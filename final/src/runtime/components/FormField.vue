<script lang="ts">
import type { Ref, VNode } from 'vue'
import type { AppConfig } from '@nuxt/schema'
import theme from '#build/ui/form-field'
import type { ComponentConfig } from '../types/tv'
import type { FormValidationTrigger, FormErrorDisplayTarget } from '../types/form'

type FormField = ComponentConfig<typeof theme, AppConfig, 'formField'>

export interface FormFieldProps {
  /**
   * The element or component this component should render as.
   * @defaultValue 'div'
   */
  as?: any
  /** The name of the FormField. Also used to match form errors. */
  name?: string
  /** A regular expression to match form error names. */
  errorPattern?: RegExp
  label?: string
  description?: string
  help?: string
  error?: boolean | string
  hint?: string
  /**
   * @defaultValue 'md'
   */
  size?: FormField['variants']['size']
  required?: boolean
  /** If true, validation on input will be active immediately instead of waiting for a blur event. */
  eagerValidation?: boolean
  /**
   * Delay in milliseconds before validating the form on input events.
   * @defaultValue `300`
   */
  validateOnInputDelay?: number
  /**
   * The orientation of the form field.
   * @defaultValue 'vertical'
   */
  orientation?: FormField['variants']['orientation']

  // --- Enhanced Validation Props ---
  /**
   * Per-field validation trigger mode(s).
   * Overrides the form-level `validateOn` for this specific field.
   */
  validateOn?: FormValidationTrigger[]
  /**
   * Target element or selector for displaying validation errors.
   * When set, errors will not be shown in the default position.
   * Can be a CSS selector string, an HTMLElement, or a function returning an HTMLElement.
   */
  errorDisplayTarget?: FormErrorDisplayTarget

  class?: any
  ui?: FormField['slots']
}

export interface FormFieldSlots {
  label?(props: { label: string | undefined }): VNode[]
  hint?(props: { hint: string | undefined }): VNode[]
  description?(props: { description: string | undefined }): VNode[]
  help?(props: { help: string | undefined }): VNode[]
  error?(props: { error: string | true | undefined }): VNode[]
  default?(props: { error: string | true | undefined, validationState: FormFieldValidationState }): VNode[]
  /** Slot for custom validation state indicator (loading spinner, check icon, etc.) */
  validationIndicator?(props: { state: FormFieldValidationState }): VNode[]
}
</script>

<script setup lang="ts">
import { computed, ref, inject, provide, useId, watch, onUnmounted } from 'vue'
import { Primitive, Label } from 'reka-ui'
import { useAppConfig } from '#imports'
import { useComponentUI } from '../composables/useComponentUI'
import { formFieldInjectionKey, inputIdInjectionKey, formErrorsInjectionKey, formInputsInjectionKey, formValidationStatusesInjectionKey } from '../composables/useFormField'
import { tv } from '../utils/tv'
import type { FormError, FormFieldInjectedOptions, FormFieldValidationStatus, FormFieldValidationState } from '../types/form'

const props = withDefaults(defineProps<FormFieldProps>(), {
  error: undefined
})
const slots = defineSlots<FormFieldSlots>()

const appConfig = useAppConfig() as FormField['AppConfig']
const uiProp = useComponentUI('formField', props)

const ui = computed(() => tv({ extend: tv(theme), ...(appConfig.ui?.formField || {}) })({
  size: props.size,
  required: props.required,
  orientation: props.orientation
}))

const formErrors = inject<Ref<FormError[]> | null>(formErrorsInjectionKey, null)
const validationStatuses = inject<ReturnType<typeof computed<Record<string, FormFieldValidationStatus>>> | null>(formValidationStatusesInjectionKey, null)

const error = computed(() => props.error || formErrors?.value?.find(error => error.name === props.name || (props.errorPattern && error.name?.match(props.errorPattern)))?.message)

// Get this field's validation state
const validationState = computed<FormFieldValidationState>(() => {
  if (!props.name || !validationStatuses?.value) return 'idle'
  return validationStatuses.value[props.name]?.state ?? 'idle'
})

const validationMessage = computed<string | undefined>(() => {
  if (!props.name || !validationStatuses?.value) return undefined
  return validationStatuses.value[props.name]?.message
})

const id = ref(useId())
// Copies id's initial value to bind aria-attributes such as aria-describedby.
// This is required for the RadioGroup component which unsets the id value.
const ariaId = id.value

const formInputs = inject(formInputsInjectionKey, undefined)
watch(id, () => {
  if (formInputs && props.name) {
    formInputs.value[props.name] = { id: id.value, pattern: props.errorPattern }
  }
}, { immediate: true })

provide(inputIdInjectionKey, id)

provide(formFieldInjectionKey, computed(() => ({
  error: error.value,
  name: props.name,
  size: props.size,
  eagerValidation: props.eagerValidation,
  validateOnInputDelay: props.validateOnInputDelay,
  errorPattern: props.errorPattern,
  hint: props.hint,
  description: props.description,
  help: props.help,
  ariaId,
  validationState: validationState.value,
  validateOn: props.validateOn,
  errorDisplayTarget: props.errorDisplayTarget
}) as FormFieldInjectedOptions<FormFieldProps>))

// --- Custom Error Display Target ---
let errorDisplayEl: HTMLElement | null = null
let errorObserver: MutationObserver | null = null

function resolveErrorDisplayTarget(): HTMLElement | null {
  if (!props.errorDisplayTarget) return null

  if (typeof props.errorDisplayTarget === 'string') {
    return document.querySelector(props.errorDisplayTarget)
  } else if (typeof props.errorDisplayTarget === 'function') {
    return props.errorDisplayTarget()
  } else if (props.errorDisplayTarget instanceof HTMLElement) {
    return props.errorDisplayTarget
  }
  return null
}

// Sync error to custom display target
function syncErrorToTarget(errorMsg: string | true | undefined) {
  if (!props.errorDisplayTarget) return

  const target = resolveErrorDisplayTarget()
  if (!target) return

  if (errorMsg && typeof errorMsg === 'string') {
    target.textContent = errorMsg
    target.setAttribute('role', 'alert')
    target.setAttribute('aria-live', 'assertive')
  } else {
    target.textContent = ''
    target.removeAttribute('role')
    target.removeAttribute('aria-live')
  }
}

// Watch for error changes and sync to custom target
watch(error, (newError) => {
  syncErrorToTarget(newError)
}, { immediate: true })

onUnmounted(() => {
  // Clean up any DOM changes we made to custom target
  if (errorDisplayEl) {
    errorDisplayEl.textContent = ''
  }
  if (errorObserver) {
    errorObserver.disconnect()
  }
})

// Determine if we should show the default error display
// (skip if a custom error display target is configured)
const showDefaultError = computed(() => {
  return !props.errorDisplayTarget
})
</script>

<template>
  <Primitive :as="as" :data-orientation="orientation" data-slot="root" :class="ui.root({ class: [uiProp?.root, props.class] })">
    <div data-slot="wrapper" :class="ui.wrapper({ class: uiProp?.wrapper })">
      <div v-if="label || !!slots.label" data-slot="labelWrapper" :class="ui.labelWrapper({ class: uiProp?.labelWrapper })">
        <Label :for="id" data-slot="label" :class="ui.label({ class: uiProp?.label })">
          <slot name="label" :label="label">
            {{ label }}
          </slot>
        </Label>
        <span v-if="hint || !!slots.hint" :id="`${ariaId}-hint`" data-slot="hint" :class="ui.hint({ class: uiProp?.hint })">
          <slot name="hint" :hint="hint">
            {{ hint }}
          </slot>
        </span>
        <!-- Validation state indicator -->
        <span v-if="validationState !== 'idle' && !!slots.validationIndicator" data-slot="validationIndicator" class="ml-1">
          <slot name="validationIndicator" :state="validationState" />
        </span>
      </div>

      <p v-if="description || !!slots.description" :id="`${ariaId}-description`" data-slot="description" :class="ui.description({ class: uiProp?.description })">
        <slot name="description" :description="description">
          {{ description }}
        </slot>
      </p>
    </div>

    <div :class="[(label || !!slots.label || description || !!slots.description) && ui.container({ class: uiProp?.container })]">
      <slot :error="error" :validation-state="validationState" />
      <template v-if="showDefaultError">
        <div v-if="props.error !== false && ((typeof error === 'string' && error) || !!slots.error)" :id="`${ariaId}-error`" data-slot="error" :class="ui.error({ class: uiProp?.error })">
          <slot name="error" :error="error">
            {{ error }}
          </slot>
        </div>
        <div v-else-if="help || !!slots.help" :id="`${ariaId}-help`" data-slot="help" :class="ui.help({ class: uiProp?.help })">
          <slot name="help" :help="help">
            {{ help }}
          </slot>
        </div>
      </template>
    </div>
  </Primitive>
</template>
