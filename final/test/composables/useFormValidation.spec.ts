import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { ref, nextTick } from 'vue'
import { useFormValidation } from '../../src/runtime/composables/useFormValidation'
import type { FormFieldValidation, FormValidationRule } from '../../src/runtime/types/form'

describe('useFormValidation', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('validateField', () => {
    it('returns no errors for valid field', async () => {
      const fieldValidations = ref<FormFieldValidation[]>([
        {
          name: 'email',
          rules: [
            { validate: (v: string) => v ? undefined : 'Required' }
          ]
        }
      ])

      const { validateField } = useFormValidation({ fieldValidations })
      const errors = await validateField('email', 'test@test.com', {})

      expect(errors).toHaveLength(0)
    })

    it('returns error for invalid field', async () => {
      const fieldValidations = ref<FormFieldValidation[]>([
        {
          name: 'email',
          rules: [
            { validate: (v: string) => v ? undefined : 'Required' }
          ]
        }
      ])

      const { validateField } = useFormValidation({ fieldValidations })
      const errors = await validateField('email', '', {})

      expect(errors).toHaveLength(1)
      expect(errors[0].message).toBe('Required')
    })

    it('supports async validation rules', async () => {
      const fieldValidations = ref<FormFieldValidation[]>([
        {
          name: 'username',
          rules: [
            {
              validate: async (v: string) => {
                await new Promise(r => setTimeout(r, 10))
                return v === 'taken' ? 'Username is taken' : undefined
              }
            }
          ]
        }
      ])

      const { validateField } = useFormValidation({ fieldValidations })

      // Invalid
      const errors = await validateField('username', 'taken', {})
      expect(errors).toHaveLength(1)
      expect(errors[0].message).toBe('Username is taken')

      // Valid
      const errors2 = await validateField('username', 'available', {})
      expect(errors2).toHaveLength(0)
    })

    it('stops on first error', async () => {
      const fieldValidations = ref<FormFieldValidation[]>([
        {
          name: 'field',
          rules: [
            { validate: () => 'First error' },
            { validate: () => 'Second error' }
          ]
        }
      ])

      const { validateField } = useFormValidation({ fieldValidations })
      const errors = await validateField('field', 'value', {})

      expect(errors).toHaveLength(1)
      expect(errors[0].message).toBe('First error')
    })

    it('skips rules when "when" condition returns false', async () => {
      const fieldValidations = ref<FormFieldValidation[]>([
        {
          name: 'email',
          rules: [
            {
              validate: (v: string) => v.endsWith('.cn') ? undefined : 'Must use .cn email',
              when: (formData) => formData.country === 'cn'
            }
          ]
        }
      ])

      const { validateField } = useFormValidation({ fieldValidations })

      // When condition is false, rule is skipped
      const errors1 = await validateField('email', 'test@gmail.com', { country: 'us' })
      expect(errors1).toHaveLength(0)

      // When condition is true, rule applies
      const errors2 = await validateField('email', 'test@gmail.com', { country: 'cn' })
      expect(errors2).toHaveLength(1)
    })

    it('filters rules by trigger', async () => {
      const fieldValidations = ref<FormFieldValidation[]>([
        {
          name: 'field',
          rules: [
            { validate: () => 'Blur error', trigger: ['blur'] },
            { validate: () => 'Input error', trigger: ['input'] }
          ]
        }
      ])

      const { validateField } = useFormValidation({ fieldValidations })

      // Only blur rule should fire
      const errors = await validateField('field', 'val', {}, { trigger: 'blur' })
      expect(errors).toHaveLength(1)
      expect(errors[0].message).toBe('Blur error')
    })
  })

  describe('validation status', () => {
    it('tracks validation state', async () => {
      const fieldValidations = ref<FormFieldValidation[]>([
        {
          name: 'email',
          rules: [
            { validate: (v: string) => v ? undefined : 'Required' }
          ]
        }
      ])

      const { validateField, getStatus } = useFormValidation({ fieldValidations })

      expect(getStatus('email').state).toBe('idle')

      // Valid value
      await validateField('email', 'test@test.com', {})
      expect(getStatus('email').state).toBe('success')

      // Invalid value
      await validateField('email', '', {})
      expect(getStatus('email').state).toBe('error')
    })

    it('clears status', async () => {
      const fieldValidations = ref<FormFieldValidation[]>([
        {
          name: 'email',
          rules: [
            { validate: (v: string) => v ? undefined : 'Required' }
          ]
        }
      ])

      const { validateField, getStatus, clearStatus } = useFormValidation({ fieldValidations })

      await validateField('email', 'test@test.com', {})
      expect(getStatus('email').state).toBe('success')

      clearStatus('email')
      expect(getStatus('email').state).toBe('idle')

      // Clear all
      await validateField('email', 'test@test.com', {})
      clearStatus()
      expect(getStatus('email').state).toBe('idle')
    })
  })

  describe('cancelPending', () => {
    it('cancels pending validations', async () => {
      const fieldValidations = ref<FormFieldValidation[]>([
        {
          name: 'username',
          rules: [
            {
              validate: async (v: string) => {
                await new Promise(r => setTimeout(r, 100))
                return 'Should be cancelled'
              },
              debounce: 50
            }
          ]
        }
      ])

      const { validateFieldWithTiming, cancelPending, getStatus } = useFormValidation({ fieldValidations })

      validateFieldWithTiming('username', 'test', {}, 'blur')

      // Advance past the debounce
      await vi.advanceTimersByTimeAsync(30)

      // Cancel before validation completes
      cancelPending('username')

      await vi.advanceTimersByTimeAsync(200)
      await nextTick()

      // Status should remain idle (cancelled)
      expect(getStatus('username').state).toBe('idle')
    })
  })

  describe('validateAll', () => {
    it('validates all configured fields', async () => {
      const fieldValidations = ref<FormFieldValidation[]>([
        {
          name: 'email',
          rules: [{ validate: (v: string) => v ? undefined : 'Email required' }]
        },
        {
          name: 'password',
          rules: [{ validate: (v: string) => v ? undefined : 'Password required' }]
        }
      ])

      const { validateAll } = useFormValidation({ fieldValidations })

      const errors = await validateAll({}, (name) => undefined)
      expect(errors).toHaveLength(2)
    })
  })

  describe('rule presets', () => {
    it('registers and retrieves presets', () => {
      const { registerPreset, getPreset } = useFormValidation()

      const rules: FormValidationRule[] = [
        { validate: (v: string) => v ? undefined : 'Required' }
      ]

      registerPreset('required', rules)

      expect(getPreset('required')).toEqual(rules)
      expect(getPreset('nonexistent')).toBeUndefined()
    })
  })

  describe('formatErrorMessage', () => {
    it('replaces placeholders in templates', () => {
      const { formatErrorMessage } = useFormValidation()

      expect(formatErrorMessage('Must be at least {min} characters', { min: 8 }))
        .toBe('Must be at least 8 characters')

      expect(formatErrorMessage('Field {name} is required', { name: 'email' }))
        .toBe('Field email is required')

      expect(formatErrorMessage('No placeholders'))
        .toBe('No placeholders')
    })
  })
})
