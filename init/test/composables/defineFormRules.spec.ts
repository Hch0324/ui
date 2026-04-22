import { describe, it, expect } from 'vitest'
import {
  defineFormRules,
  defineFieldValidation,
  composeRules,
  requiredRule,
  minLengthRule,
  maxLengthRule,
  emailRule,
  patternRule,
  conditionalRule
} from '../../src/runtime/composables/defineFormRules'

describe('defineFormRules', () => {
  it('returns the rules array', () => {
    const rules = defineFormRules([
      { validate: (v: string) => v ? undefined : 'Required' }
    ])
    expect(rules).toHaveLength(1)
  })
})

describe('built-in rules', () => {
  describe('requiredRule', () => {
    it('returns error for empty values', () => {
      const rule = requiredRule()
      expect(rule.validate!(undefined as any, {})).toBe('This field is required')
      expect(rule.validate!(null as any, {})).toBe('This field is required')
      expect(rule.validate!('', {})).toBe('This field is required')
      expect(rule.validate!([], {})).toBe('This field is required')
    })

    it('returns undefined for valid values', () => {
      const rule = requiredRule()
      expect(rule.validate!('hello', {})).toBeUndefined()
      expect(rule.validate!(0, {})).toBeUndefined()
      expect(rule.validate!(['item'], {})).toBeUndefined()
    })

    it('uses custom message', () => {
      const rule = requiredRule('Custom required message')
      expect(rule.validate!('', {})).toBe('Custom required message')
    })
  })

  describe('minLengthRule', () => {
    it('returns error for short strings', () => {
      const rule = minLengthRule(5)
      expect(rule.validate!('hi', {})).toBeTruthy()
    })

    it('passes for valid strings', () => {
      const rule = minLengthRule(5)
      expect(rule.validate!('hello', {})).toBeUndefined()
    })

    it('passes for empty strings', () => {
      const rule = minLengthRule(5)
      expect(rule.validate!('', {})).toBeUndefined()
    })
  })

  describe('maxLengthRule', () => {
    it('returns error for long strings', () => {
      const rule = maxLengthRule(5)
      expect(rule.validate!('hello world', {})).toBeTruthy()
    })

    it('passes for valid strings', () => {
      const rule = maxLengthRule(5)
      expect(rule.validate!('hi', {})).toBeUndefined()
    })
  })

  describe('emailRule', () => {
    it('returns error for invalid emails', () => {
      const rule = emailRule()
      expect(rule.validate!('notanemail', {})).toBeTruthy()
      expect(rule.validate!('missing@', {})).toBeTruthy()
    })

    it('passes for valid emails', () => {
      const rule = emailRule()
      expect(rule.validate!('test@example.com', {})).toBeUndefined()
    })
  })

  describe('patternRule', () => {
    it('validates against regex pattern', () => {
      const rule = patternRule(/^\d+$/)
      expect(rule.validate!('abc', {})).toBeTruthy()
      expect(rule.validate!('123', {})).toBeUndefined()
    })
  })

  describe('conditionalRule', () => {
    it('wraps rule with when condition', () => {
      const baseRule = requiredRule('Required when active')
      const rule = conditionalRule(baseRule, (formData) => formData.active === true)

      expect(rule.when).toBeDefined()
      expect(rule.when!({ active: true })).toBe(true)
      expect(rule.when!({ active: false })).toBe(false)
    })
  })
})

describe('composeRules', () => {
  it('combines multiple rule arrays', () => {
    const rules1 = [requiredRule()]
    const rules2 = [minLengthRule(5)]
    const combined = composeRules(rules1, rules2)

    expect(combined).toHaveLength(2)
  })

  it('handles empty arrays', () => {
    const combined = composeRules([], [requiredRule()])
    expect(combined).toHaveLength(1)
  })
})

describe('defineFieldValidation', () => {
  it('creates a field validation config', () => {
    const config = defineFieldValidation('email', [requiredRule(), emailRule()], {
      validateOn: ['blur'],
      skipOnDisabled: true
    })

    expect(config.name).toBe('email')
    expect(config.rules).toHaveLength(2)
    expect(config.validateOn).toEqual(['blur'])
    expect(config.skipOnDisabled).toBe(true)
  })

  it('uses defaults when no opts provided', () => {
    const config = defineFieldValidation('name', [requiredRule()])

    expect(config.validateOn).toBeUndefined()
    expect(config.skipOnDisabled).toBeUndefined()
  })
})
