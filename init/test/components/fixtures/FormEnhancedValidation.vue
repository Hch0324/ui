<script setup lang="ts">
import { reactive, useTemplateRef } from 'vue'
import type { FormFieldValidation, FormValidationRule } from '@nuxt/ui'

const state = reactive<any>({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  country: ''
})

const form = useTemplateRef('form')

// Username async validation - check if taken
const checkUsername: FormValidationRule<string> = {
  validate: async (value: string) => {
    if (!value) return undefined
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500))
    const taken = ['admin', 'root', 'test'].includes(value.toLowerCase())
    if (taken) return 'This username is already taken'
    return undefined
  },
  debounce: 500,
  trigger: ['change', 'blur']
}

// Conditional validation - password confirmation only when password is set
const confirmPasswordRule: FormValidationRule<string> = {
  validate: (value: string, formData: Record<string, any>) => {
    if (formData.password && value !== formData.password) {
      return 'Passwords do not match'
    }
    return undefined
  },
  when: (formData: Record<string, any>) => !!formData.password,
  trigger: ['blur', 'change']
}

// Country-specific email validation
const countryEmailRule: FormValidationRule<string> = {
  validate: (value: string, formData: Record<string, any>) => {
    if (!value) return undefined
    if (formData.country === 'cn' && !value.endsWith('.cn')) {
      return 'Chinese users must use a .cn email address'
    }
    return undefined
  },
  when: (formData: Record<string, any>) => formData.country === 'cn',
  trigger: ['blur']
}

const fieldValidations: FormFieldValidation[] = [
  {
    name: 'username',
    rules: [
      { validate: (v: string) => v ? undefined : 'Username is required' },
      checkUsername
    ],
    validateOn: ['blur', 'change']
  },
  {
    name: 'email',
    rules: [
      { validate: (v: string) => v ? undefined : 'Email is required' },
      { validate: (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? undefined : 'Invalid email format' },
      countryEmailRule
    ],
    validateOn: ['blur']
  },
  {
    name: 'password',
    rules: [
      { validate: (v: string) => v ? undefined : 'Password is required' },
      { validate: (v: string) => v?.length >= 8 ? undefined : 'Must be at least 8 characters' }
    ],
    validateOn: ['blur', 'input']
  },
  {
    name: 'confirmPassword',
    rules: [confirmPasswordRule],
    validateOn: ['blur']
  }
]
</script>

<template>
  <UForm
    id="enhanced"
    ref="form"
    :state="state"
    :field-validations="fieldValidations"
    :auto-focus-on-error="true"
    class="gap-4 flex flex-col w-80"
  >
    <UFormField label="Username" name="username" required>
      <UInput v-model="state.username" placeholder="Enter username" class="w-full" />
    </UFormField>

    <UFormField label="Email" name="email" required>
      <UInput v-model="state.email" placeholder="Enter email" class="w-full" />
    </UFormField>

    <UFormField label="Country" name="country">
      <USelect v-model="state.country" :items="[{ label: 'China', value: 'cn' }, { label: 'Other', value: 'other' }]" class="w-full" />
    </UFormField>

    <UFormField label="Password" name="password" required>
      <UInput v-model="state.password" type="password" placeholder="Enter password" class="w-full" />
    </UFormField>

    <UFormField label="Confirm Password" name="confirmPassword">
      <UInput v-model="state.confirmPassword" type="password" placeholder="Confirm password" class="w-full" />
    </UFormField>

    <div class="flex gap-2">
      <UButton type="submit">Submit</UButton>
      <UButton variant="outline" @click="form?.clear()">Clear</UButton>
    </div>
  </UForm>
</template>
