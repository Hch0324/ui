import { ref, computed, watch, onUnmounted, nextTick } from 'vue'
import { useDebounceFn, useThrottleFn } from '@vueuse/core'
import type {
  FormValidationRule,
  FormFieldValidation,
  FormFieldValidationState,
  FormFieldValidationStatus,
  FormValidationTrigger,
  FormError
} from '../types/form'

interface PendingValidation {
  abortController: AbortController
  timerId: ReturnType<typeof setTimeout> | null
}

export function useFormValidation(options?: {
  fieldValidations?: Ref<FormFieldValidation[]>
  getMessage?: (key: string, params?: Record<string, any>) => string
}) {
  const fieldValidations = options?.fieldValidations ?? ref<FormFieldValidation[]>([])
  const getMessage = options?.getMessage ?? ((key: string) => key)

  const validationStatuses = ref<Record<string, FormFieldValidationStatus>>({})
  const pendingValidations = new Map<string, PendingValidation>()

  // Rule presets registry
  const rulePresets = new Map<string, FormValidationRule[]>()

  function registerPreset(name: string, rules: FormValidationRule[]) {
    rulePresets.set(name, rules)
  }

  function getPreset(name: string): FormValidationRule[] | undefined {
    return rulePresets.get(name)
  }

  function getStatus(name: string): FormFieldValidationStatus {
    return validationStatuses.value[name] ?? { state: 'idle' }
  }

  function setStatus(name: string, state: FormFieldValidationState, message?: string) {
    validationStatuses.value[name] = { state, message }
  }

  function clearStatus(name?: string) {
    if (name) {
      validationStatuses.value[name] = { state: 'idle' }
    } else {
      validationStatuses.value = {}
    }
  }

  // Cancel a pending validation for a specific field
  function cancelPending(name: string) {
    const pending = pendingValidations.get(name)
    if (pending) {
      pending.abortController.abort()
      if (pending.timerId) {
        clearTimeout(pending.timerId)
      }
      pendingValidations.delete(name)
    }
  }

  // Cancel all pending validations
  function cancelAllPending() {
    for (const name of pendingValidations.keys()) {
      cancelPending(name)
    }
  }

  // Resolve rules for a field, expanding presets and checking conditions
  function resolveRulesForField(name: string, formData: Record<string, any>): FormValidationRule[] {
    const fieldConfig = fieldValidations.value.find(f => f.name === name)
    if (!fieldConfig) return []

    const rules: FormValidationRule[] = []
    for (const rule of fieldConfig.rules) {
      // Check "when" condition
      if (rule.when && !rule.when(formData)) {
        continue
      }
      rules.push(rule)
    }

    return rules
  }

  // Check if a rule should fire for a given trigger
  function shouldTrigger(rule: FormValidationRule, trigger: FormValidationTrigger, fieldValidateOn?: FormValidationTrigger[]): boolean {
    const triggers = rule.trigger ?? fieldValidateOn ?? ['blur', 'change', 'input']
    return triggers.includes(trigger)
  }

  // Core: validate a single field's value against its rules
  async function validateField(
    name: string,
    value: any,
    formData: Record<string, any>,
    opts?: { trigger?: FormValidationTrigger, signal?: AbortSignal }
  ): Promise<FormError[]> {
    const fieldConfig = fieldValidations.value.find(f => f.name === name)
    if (!fieldConfig) return []

    // Skip on disabled/readonly if configured
    if (fieldConfig.skipOnDisabled !== false) {
      // The caller should check this; we just proceed with validation
    }

    const rules = resolveRulesForField(name, formData)
    const errors: FormError[] = []

    // Filter rules by trigger if provided
    const applicableRules = opts?.trigger
      ? rules.filter(r => shouldTrigger(r, opts.trigger!, fieldConfig.validateOn))
      : rules

    if (applicableRules.length === 0) return []

    setStatus(name, 'validating')

    for (const rule of applicableRules) {
      if (opts?.signal?.aborted) {
        setStatus(name, 'idle')
        return errors
      }

      try {
        let result = rule.validate(value, formData)

        // Handle async rules
        if (result instanceof Promise) {
          result = await result
        }

        if (opts?.signal?.aborted) {
          setStatus(name, 'idle')
          return errors
        }

        if (result !== undefined) {
          const message = rule.message ?? result
          errors.push({ name, message })
          setStatus(name, 'error', message)
          return errors // Stop on first error
        }
      } catch (e: any) {
        if (opts?.signal?.aborted) {
          setStatus(name, 'idle')
          return errors
        }
        // Treat exception as validation error
        const message = rule.message ?? e?.message ?? getMessage('validation.error')
        errors.push({ name, message })
        setStatus(name, 'error', message)
        return errors
      }
    }

    if (errors.length === 0) {
      setStatus(name, 'success')
    }

    return errors
  }

  // Validate a field with debounce/throttle support
  function validateFieldWithTiming(
    name: string,
    value: any,
    formData: Record<string, any>,
    trigger: FormValidationTrigger
  ): Promise<FormError[]> {
    // Cancel any existing pending validation for this field
    cancelPending(name)

    const fieldConfig = fieldValidations.value.find(f => f.name === name)
    if (!fieldConfig) return Promise.resolve([])

    const rules = resolveRulesForField(name, formData)
    const applicableRules = rules.filter(r => shouldTrigger(r, trigger, fieldConfig.validateOn))

    if (applicableRules.length === 0) return Promise.resolve([])

    // Determine the timing strategy (throttle takes precedence)
    const hasAsync = applicableRules.some(r => r.validate.length > 1 || r.validate.constructor.name === 'AsyncFunction')
    const throttleTime = applicableRules.find(r => r.throttle !== undefined)?.throttle
    const debounceTime = applicableRules.find(r => r.debounce !== undefined)?.debounce ?? (hasAsync ? 300 : 0)

    const abortController = new AbortController()
    const pending: PendingValidation = { abortController, timerId: null }
    pendingValidations.set(name, pending)

    const doValidate = () => validateField(name, value, formData, { trigger, signal: abortController.signal })

    if (throttleTime) {
      const throttledFn = useThrottleFn(doValidate, throttleTime)
      return throttledFn()
    } else if (debounceTime > 0) {
      return new Promise<FormError[]>((resolve) => {
        pending.timerId = setTimeout(async () => {
          const result = await doValidate()
          pendingValidations.delete(name)
          resolve(result)
        }, debounceTime)
      })
    } else {
      return doValidate()
    }
  }

  // Validate multiple fields
  async function validateFields(
    names: string[],
    formData: Record<string, any>,
    getFieldValue: (name: string) => any
  ): Promise<FormError[]> {
    const allErrors: FormError[] = []
    const results = await Promise.allSettled(
      names.map(name => validateField(name, getFieldValue(name), formData))
    )

    for (const result of results) {
      if (result.status === 'fulfilled') {
        allErrors.push(...result.value)
      }
    }

    return allErrors
  }

  // Validate all configured fields
  async function validateAll(
    formData: Record<string, any>,
    getFieldValue: (name: string) => any
  ): Promise<FormError[]> {
    const names = fieldValidations.value.map(f => f.name)
    return validateFields(names, formData, getFieldValue)
  }

  // Get the effective validateOn for a field
  function getFieldValidateOn(name: string): FormValidationTrigger[] | undefined {
    return fieldValidations.value.find(f => f.name === name)?.validateOn
  }

  // Format error message with template
  function formatErrorMessage(template: string, params: Record<string, any> = {}): string {
    return template.replace(/\{(\w+)\}/g, (_, key) => String(params[key] ?? `{${key}}`))
  }

  onUnmounted(() => {
    cancelAllPending()
  })

  return {
    validationStatuses: computed(() => validationStatuses.value),
    fieldValidations,
    rulePresets,

    // Status management
    getStatus,
    setStatus,
    clearStatus,

    // Validation
    validateField,
    validateFieldWithTiming,
    validateFields,
    validateAll,

    // Cancellation
    cancelPending,
    cancelAllPending,

    // Rule presets
    registerPreset,
    getPreset,

    // Utilities
    getFieldValidateOn,
    resolveRulesForField,
    shouldTrigger,
    formatErrorMessage
  }
}
