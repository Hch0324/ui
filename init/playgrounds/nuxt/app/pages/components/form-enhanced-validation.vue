<script setup lang="ts">
import type { FormFieldValidation, FormValidationRule, FormSubmitEvent } from '@nuxt/ui'
import { defineFormRules, requiredRule, emailRule, minLengthRule, asyncRule, conditionalRule, composeRules } from '@nuxt/ui'

const state = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  country: '',
  newsletter: false,
  referralCode: ''
})

const form = useTemplateRef('form')

// Async username check rule
const checkUsernameAvailability = asyncRule(
  async (value: string) => {
    if (!value || value.length < 3) return undefined
    await new Promise(r => setTimeout(r, 600))
    const taken = ['admin', 'root', 'test', 'user'].includes(value.toLowerCase())
    return taken ? 'This username is already taken' : undefined
  },
  { debounce: 500, message: 'Username unavailable' }
)

// Conditional rule: confirm password only when password is set
const matchPasswordRule = conditionalRule(
  {
    validate: (value: string, formData: Record<string, any>) => {
      if (value !== formData.password) return 'Passwords do not match'
      return undefined
    },
    trigger: ['blur', 'change']
  },
  (formData) => !!formData.password
)

// Conditional rule: referral code required when country is cn
const referralCodeRule = conditionalRule(
  requiredRule('Referral code is required for Chinese users'),
  (formData) => formData.country === 'cn'
)

// Field validation configs
const fieldValidations: FormFieldValidation[] = [
  {
    name: 'username',
    rules: composeRules(
      [requiredRule('Username is required')],
      [minLengthRule(3)],
      [checkUsernameAvailability]
    ),
    validateOn: ['blur', 'change']
  },
  {
    name: 'email',
    rules: [requiredRule('Email is required'), emailRule()],
    validateOn: ['blur']
  },
  {
    name: 'password',
    rules: [requiredRule('Password is required'), minLengthRule(8)],
    validateOn: ['blur', 'input']
  },
  {
    name: 'confirmPassword',
    rules: [matchPasswordRule],
    validateOn: ['blur']
  },
  {
    name: 'referralCode',
    rules: [referralCodeRule],
    validateOn: ['blur']
  }
]

// Error message templates (i18n-ready)
const errorMessages = {
  required: '此字段为必填项',
  minLength: '至少需要 {min} 个字符',
  email: '请输入有效的邮箱地址',
  'username.unavailable': '用户名已被占用'
}

const autoFocusOnError = ref(true)

async function onSubmit(event: FormSubmitEvent<any>) {
  console.log('Form submitted:', event.data)
}

function validateUsername() {
  form.value?.validateFields(['username'])
}

function cancelAll() {
  form.value?.cancelValidation()
}
</script>

<template>
  <div class="p-8 max-w-2xl mx-auto">
    <h1 class="text-2xl font-bold mb-6">Enhanced Form Validation Demo</h1>

    <UForm
      ref="form"
      :state="state"
      :field-validations="fieldValidations"
      :error-messages="errorMessages"
      :auto-focus-on-error="autoFocusOnError"
      class="gap-4 flex flex-col"
      @submit="onSubmit"
    >
      <!-- Username with async validation -->
      <UFormField label="Username" name="username" required>
        <UInput v-model="state.username" placeholder="Try 'admin' to see async error" class="w-full" />
      </UFormField>

      <!-- Email with standard validation -->
      <UFormField label="Email" name="email" required>
        <UInput v-model="state.email" placeholder="user@example.com" class="w-full" />
      </UFormField>

      <!-- Country selector that affects referral code -->
      <UFormField label="Country" name="country">
        <USelect
          v-model="state.country"
          :items="[
            { label: 'United States', value: 'us' },
            { label: 'China', value: 'cn' },
            { label: 'Other', value: 'other' }
          ]"
          placeholder="Select country"
          class="w-full"
        />
      </UFormField>

      <!-- Referral code: only required when country is 'cn' (conditional validation) -->
      <UFormField label="Referral Code" name="referralCode">
        <UInput v-model="state.referralCode" placeholder="Required for Chinese users" class="w-full" />
      </UFormField>

      <!-- Password with input-time validation -->
      <UFormField label="Password" name="password" required>
        <UInput v-model="state.password" type="password" placeholder="Min 8 characters" class="w-full" />
      </UFormField>

      <!-- Confirm password: conditional on password being set -->
      <UFormField label="Confirm Password" name="confirmPassword">
        <UInput v-model="state.confirmPassword" type="password" placeholder="Must match password" class="w-full" />
      </UFormField>

      <div class="flex gap-2 mt-4">
        <UButton type="submit">
          Submit
        </UButton>
        <UButton variant="outline" @click="form?.clear()">
          Clear
        </UButton>
        <UButton variant="outline" @click="validateUsername">
          Validate Username Only
        </UButton>
        <UButton variant="outline" color="error" @click="cancelAll">
          Cancel Pending
        </UButton>
      </div>
    </UForm>

    <!-- Debug panel -->
    <div class="mt-8 p-4 bg-elevated rounded-lg text-sm">
      <h3 class="font-semibold mb-2">Validation Statuses</h3>
      <pre class="text-muted">{{ JSON.stringify(form?.validationStatuses, null, 2) }}</pre>
      <h3 class="font-semibold mt-4 mb-2">Form State</h3>
      <pre class="text-muted">{{ JSON.stringify(state, null, 2) }}</pre>
    </div>

    <div class="mt-4 flex items-center gap-2">
      <UCheckbox v-model="autoFocusOnError" label="Auto-focus on error" />
    </div>
  </div>
</template>
