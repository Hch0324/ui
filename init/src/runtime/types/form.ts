import type { StandardSchemaV1 } from '@standard-schema/spec'
import type { ComputedRef, DeepReadonly, Ref } from 'vue'
import type { GetObjectField } from './utils'
import type { Struct as SuperstructSchema } from 'superstruct'

// --- Validation Trigger Types ---
export type FormValidationTrigger = 'blur' | 'input' | 'change'

// --- Validation State ---
export type FormFieldValidationState = 'idle' | 'validating' | 'success' | 'error'

export interface FormFieldValidationStatus {
  state: FormFieldValidationState
  message?: string
}

// --- Async Validation Rule ---
export interface FormValidationRule<T = any> {
  /** The validation function. Return error message string on failure, or void/undefined on success. */
  validate: (value: T, formData: Record<string, any>) => string | undefined | Promise<string | undefined>
  /** Trigger mode for this rule. Defaults to the field's validateOn setting. */
  trigger?: FormValidationTrigger[]
  /** Debounce time in ms for async rules. Defaults to 300. */
  debounce?: number
  /** Throttle time in ms for async rules. Takes precedence over debounce if both set. */
  throttle?: number
  /** Condition function - rule is active only when this returns true. */
  when?: (formData: Record<string, any>) => boolean
  /** Custom error message (overrides the return value from validate). Supports {name}, {value} placeholders. */
  message?: string
}

// --- Per-field Validation Config ---
export interface FormFieldValidation<T = any> {
  /** Field name to validate. */
  name: string
  /** Array of validation rules for this field. */
  rules: FormValidationRule<T>[]
  /** Trigger mode(s) for this field. Overrides form-level validateOn. */
  validateOn?: FormValidationTrigger[]
  /** Skip validation when form is disabled or readonly. @defaultValue true */
  skipOnDisabled?: boolean
}

// --- Rule Preset Definition ---
export interface FormRulePreset<T = any> {
  name: string
  rules: FormValidationRule<T>[]
}

// --- Error Message Template ---
export interface FormErrorMessageTemplate {
  /** Message key / rule name. */
  key: string
  /** Message template with {name}, {value}, {min}, {max}, etc. placeholders. */
  template: string
}

// --- Custom Error Display ---
export type FormErrorDisplayTarget = string | HTMLElement | (() => HTMLElement | null)

export interface Form<S extends FormSchema> {
  validate<T extends boolean>(opts?: { name?: keyof FormData<S, false> | (keyof FormData<S, false>)[], silent?: boolean, nested?: boolean, transform?: T }): Promise<FormData<S, T> | false>
  clear (path?: keyof FormData<S, false> | string | RegExp): void
  errors: Ref<FormError[]>
  setErrors (errs: FormError[], name?: keyof FormData<S, false> | string | RegExp): void
  getErrors (name?: keyof FormData<S, false> | string | RegExp): FormError[]
  submit (): Promise<void>
  disabled: ComputedRef<boolean>
  dirty: ComputedRef<boolean>
  loading: Ref<boolean>

  dirtyFields: ReadonlySet<DeepReadonly<keyof FormData<S, false>>>
  touchedFields: ReadonlySet<DeepReadonly<keyof FormData<S, false>>>
  blurredFields: ReadonlySet<DeepReadonly<keyof FormData<S, false>>>

  // --- Enhanced validation API ---
  /** Per-field validation status map. */
  validationStatuses: Ref<Record<string, FormFieldValidationStatus>>
  /** Validate specific fields by name array. */
  validateFields (names: (keyof FormData<S, false> & string)[]): Promise<boolean>
  /** Validate a field group. */
  validateGroup (group: string): Promise<boolean>
  /** Cancel pending async validations. */
  cancelValidation (name?: keyof FormData<S, false> & string): void
  /** Get validation status for a specific field. */
  getValidationStatus (name: keyof FormData<S, false> & string): FormFieldValidationStatus
  /** Auto-focus first error field. */
  focusFirstError (): void
}

export type FormSchema<I extends object = object, O extends object = I>
  = | SuperstructSchema<any, any>
    | StandardSchemaV1<I, O>

// Define a utility type to infer the input type based on the schema type
export type InferInput<Schema> = Schema extends StandardSchemaV1 ? StandardSchemaV1.InferInput<Schema>
  : Schema extends SuperstructSchema<infer I, any> ? I
    : Schema extends StandardSchemaV1 ? StandardSchemaV1.InferInput<Schema>
      : never

// Define a utility type to infer the output type based on the schema type
export type InferOutput<Schema> = Schema extends StandardSchemaV1 ? StandardSchemaV1.InferOutput<Schema>
  : Schema extends SuperstructSchema<infer O, any> ? O
    : never

export type FormData<S extends FormSchema, T extends boolean = true> = T extends true ? InferOutput<S> : InferInput<S>

export type FormInputEvents = 'input' | 'blur' | 'change' | 'focus'

export interface FormError<P extends string = string> {
  name?: P
  message: string
}

export interface FormErrorWithId extends FormError {
  id?: string
}

export type FormSubmitEvent<T> = SubmitEvent & { data: T }

export type FormValidationError = {
  errors: FormErrorWithId[]
  children?: FormErrorWithId[]
}

export type FormErrorEvent = SubmitEvent & FormValidationError

export type FormEventType = FormInputEvents

export type FormChildAttachEvent<S extends FormSchema> = {
  type: 'attach'
  formId: string | number
  validate: Form<any>['validate']
  name?: string
  api: Form<S>
}

export type FormChildDetachEvent = {
  type: 'detach'
  formId: string | number
}

export type FormInputEvent<T extends object> = {
  type: FormEventType
  name: keyof T
  eager?: boolean
}

export type FormEvent<T extends object>
  = | FormInputEvent<T>
    | FormChildAttachEvent<any>
    | FormChildDetachEvent

export interface FormInjectedOptions {
  disabled?: boolean
  validateOnInputDelay?: number
  readonly?: boolean
}

export interface FormFieldInjectedOptions<T> {
  name?: string
  size?: GetObjectField<T, 'size'>
  error?: string | boolean
  eagerValidation?: boolean
  validateOnInputDelay?: number
  errorPattern?: RegExp
  hint?: string
  description?: string
  help?: string
  ariaId: string
  // --- Enhanced validation ---
  validationState?: FormFieldValidationState
  validateOn?: FormValidationTrigger[]
  errorDisplayTarget?: FormErrorDisplayTarget
}

export interface ValidateReturnSchema<T> {
  result: T
  errors: FormError[] | null
}

export class FormValidationException extends Error {
  formId: string | number
  errors: FormErrorWithId[]

  constructor(formId: string | number, errors: FormErrorWithId[]) {
    super('Form validation exception')
    this.formId = formId
    this.errors = errors
    Object.setPrototypeOf(this, FormValidationException.prototype)
  }
}
