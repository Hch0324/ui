import type { FormValidationRule, FormRulePreset, FormFieldValidation } from '../types/form'

/**
 * Define reusable validation rules that can be composed and shared across forms.
 */
export function defineFormRules<T = any>(rules: FormValidationRule<T>[]): FormValidationRule<T>[] {
  return rules
}

/**
 * Define a named rule preset that can be registered globally and referenced by name.
 */
export function defineRulePreset<T = any>(preset: FormRulePreset<T>): FormRulePreset<T> {
  return preset
}

/**
 * Compose multiple rule presets into a single array of rules.
 * Useful for combining common validation patterns.
 */
export function composeRules(...ruleArrays: FormValidationRule[][]): FormValidationRule[] {
  return ruleArrays.flat()
}

/**
 * Create a required field rule.
 */
export function requiredRule(message?: string): FormValidationRule {
  return {
    validate: (value: any) => {
      if (value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0)) {
        return message ?? 'This field is required'
      }
    },
    message
  }
}

/**
 * Create a minimum length rule.
 */
export function minLengthRule(min: number, message?: string): FormValidationRule<string> {
  return {
    validate: (value: string) => {
      if (value && value.length < min) {
        return message ?? `Must be at least ${min} characters`
      }
    },
    message
  }
}

/**
 * Create a maximum length rule.
 */
export function maxLengthRule(max: number, message?: string): FormValidationRule<string> {
  return {
    validate: (value: string) => {
      if (value && value.length > max) {
        return message ?? `Must be no more than ${max} characters`
      }
    },
    message
  }
}

/**
 * Create an email format rule.
 */
export function emailRule(message?: string): FormValidationRule<string> {
  return {
    validate: (value: string) => {
      if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return message ?? 'Please enter a valid email address'
      }
    },
    message
  }
}

/**
 * Create a pattern match rule.
 */
export function patternRule(pattern: RegExp, message?: string): FormValidationRule<string> {
  return {
    validate: (value: string) => {
      if (value && !pattern.test(value)) {
        return message ?? 'Invalid format'
      }
    },
    message
  }
}

/**
 * Create a custom async rule (e.g., checking if a value is already taken).
 */
export function asyncRule(
  validateFn: (value: any, formData: Record<string, any>) => Promise<string | undefined>,
  opts?: { debounce?: number, throttle?: number, message?: string, when?: (formData: Record<string, any>) => boolean }
): FormValidationRule {
  return {
    validate: validateFn,
    debounce: opts?.debounce ?? 300,
    throttle: opts?.throttle,
    message: opts?.message,
    when: opts?.when
  }
}

/**
 * Create a conditional rule that only validates when the condition is met.
 */
export function conditionalRule(
  rule: FormValidationRule,
  condition: (formData: Record<string, any>) => boolean
): FormValidationRule {
  return {
    ...rule,
    when: condition
  }
}

/**
 * Create a field validation config with rules.
 */
export function defineFieldValidation<T = any>(
  name: string,
  rules: FormValidationRule<T>[],
  opts?: { validateOn?: FormValidationTrigger[], skipOnDisabled?: boolean }
): FormFieldValidation<T> {
  return {
    name,
    rules,
    validateOn: opts?.validateOn,
    skipOnDisabled: opts?.skipOnDisabled
  }
}

// Re-export the type
export type { FormValidationTrigger }
