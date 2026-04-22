<!-- eslint-disable vue/block-tag-newline -->
<script lang="ts">
import type { StepperRootProps, StepperRootEmits } from 'reka-ui'
import type { VNode } from 'vue'
import type { AppConfig } from '@nuxt/schema'
import theme from '#build/ui/stepper'
import type { IconProps } from '../types'
import type { DynamicSlots, GetItemKeys } from '../types/utils'
import type { ComponentConfig } from '../types/tv'

type Stepper = ComponentConfig<typeof theme, AppConfig, 'stepper'>

export interface StepperItem {
  slot?: string
  value?: string | number
  title?: string
  description?: string
  /**
   * @IconifyIcon
   */
  icon?: IconProps['name']
  content?: string
  disabled?: boolean
  /**
   * The status of the step.
   * @defaultValue undefined
   */
  status?: 'loading' | 'error' | 'warning'
  /**
   * The type of separator line.
   * @defaultValue 'solid'
   */
  separatorType?: 'solid' | 'dashed' | 'dotted' | 'gradient'
  /**
   * The color of the separator line.
   */
  separatorColor?: string
  class?: any
  ui?: Pick<Stepper['slots'], 'item' | 'container' | 'trigger' | 'indicator' | 'icon' | 'separator' | 'wrapper' | 'title' | 'description'>
  [key: string]: any
}

export interface StepperProps<T extends StepperItem = StepperItem> extends Pick<StepperRootProps, 'linear'> {
  /**
   * The element or component this component should render as.
   * @defaultValue 'div'
   */
  as?: any
  /**
   * The steps to display. Can be used instead of Step components.
   */
  items?: T[]
  /**
   * @defaultValue 'md'
   */
  size?: Stepper['variants']['size']
  /**
   * @defaultValue 'primary'
   */
  color?: Stepper['variants']['color']
  /**
   * The orientation of the stepper.
   * @defaultValue 'horizontal'
   */
  orientation?: Stepper['variants']['orientation']
  /**
   * The key used to get the value from the item.
   * @defaultValue 'value'
   */
  valueKey?: GetItemKeys<T>
  /**
   * The value of the step that should be active when initially rendered. Use when you do not need to control the state of the steps.
   */
  defaultValue?: string | number
  disabled?: boolean
  class?: any
  ui?: Stepper['slots']
}

export type StepperEmits<T extends StepperItem = StepperItem> = Omit<StepperRootEmits, 'update:modelValue'> & {
  next: [value: T]
  prev: [value: T]
}

type SlotProps<T extends StepperItem> = (props: { item: T }) => VNode[]

export type StepperSlots<T extends StepperItem = StepperItem> = {
  indicator?(props: { item: T, ui: Stepper['ui'] }): VNode[]
  wrapper?: SlotProps<T>
  title?: SlotProps<T>
  description?: SlotProps<T>
  content?: SlotProps<T>
  default?(): VNode[]
} & DynamicSlots<T, 'wrapper' | 'title' | 'description', { item: T }>

</script>

<script setup lang="ts" generic="T extends StepperItem">
import { computed, useSlots } from 'vue'
import { StepperRoot, useForwardProps } from 'reka-ui'
import { reactivePick, useMediaQuery } from '@vueuse/core'
import { useAppConfig } from '#imports'
import { useComponentUI } from '../composables/useComponentUI'
import { tv } from '../utils/tv'
import { get } from '../utils'
import UIcon from './Icon.vue'

const props = withDefaults(defineProps<StepperProps<T>>(), {
  orientation: 'horizontal',
  linear: true,
  valueKey: 'value'
})
const emits = defineEmits<StepperEmits<T>>()
const slots = useSlots()

const modelValue = defineModel<string | number>()

// 响应式布局：小屏幕自动切换到竖直布局
const isSmallScreen = useMediaQuery('(max-width: 768px)')

const appConfig = useAppConfig() as Stepper['AppConfig']
const uiProp = useComponentUI('stepper', props)

const rootProps = useForwardProps(reactivePick(props, 'as', 'linear'))

const ui = computed(() => {
  const effectiveOrientation = isSmallScreen.value ? 'vertical' : props.orientation
  return tv({ extend: tv(theme), ...(appConfig.ui?.stepper || {}) })({
    orientation: effectiveOrientation,
    size: props.size,
    color: props.color
  })
})

const hasItems = computed(() => props.items && props.items.length > 0)
const hasDefaultSlot = computed(() => slots.default && slots.default())

const currentStepIndex = computed({
  get() {
    const value = modelValue.value ?? props.defaultValue

    if (!props.items || props.items.length === 0) {
      return (typeof value === 'number') ? value : 0
    }

    let index;
    if (typeof value === 'string') {
      index = props.items.findIndex(item => get(item, props.valueKey as string) === value)
    } else {
      index = value
    }

    // 确保索引在有效范围内
    if (index < 0 || index >= props.items.length) {
      return Math.min(props.items.length - 1, Math.max(0, index))
    }

    return index
  },
  set(value: number) {
    if (props.items && props.items.length > 0) {
      // 确保值在有效范围内
      const validValue = Math.min(props.items.length - 1, Math.max(0, value))
      modelValue.value = get(props.items?.[validValue], props.valueKey as string) ?? validValue
    } else {
      modelValue.value = value
    }
  }
})

const currentStep = computed(() => {
  if (props.items && props.items.length > 0) {
    return props.items?.[currentStepIndex.value]
  }
  return undefined
})

const hasNext = computed(() => {
  if (props.items && props.items.length > 0) {
    return currentStepIndex.value < props.items.length - 1
  }
  // For Step components, we can't determine length easily, so assume there's a next step
  return true
})

const hasPrev = computed(() => currentStepIndex.value > 0)

defineExpose({
  next() {
    if (hasNext.value) {
      currentStepIndex.value += 1
      emits('next', currentStep.value as T)
    }
  },
  prev() {
    if (hasPrev.value) {
      currentStepIndex.value -= 1
      emits('prev', currentStep.value as T)
    }
  },
  hasNext,
  hasPrev
})
</script>

<template>
  <StepperRoot v-bind="rootProps" v-model="currentStepIndex" :orientation="isSmallScreen ? 'vertical' : orientation" data-slot="root" :class="ui.root({ class: [uiProp?.root, props.class] })">
    <div data-slot="header" :class="ui.header({ class: uiProp?.header })">
      <!-- Render Step components from default slot -->
      <template v-if="hasDefaultSlot">
        <slot />
      </template>

      <!-- Render steps from items prop -->
      <template v-else-if="hasItems">
        <StepperItem
          v-for="(item, count) in items"
          :key="item.value || count"
          :step="count"
          :disabled="item.disabled || props.disabled"
          data-slot="item"
          :class="[
            ui.item({ class: [uiProp?.item, item.ui?.item, item.class] }),
            'transition-all duration-300 ease-in-out',
            item.status === 'loading' && 'group-data-[state=loading]:text-inverted group-data-[state=loading]:bg-primary',
            item.status === 'error' && 'group-data-[state=error]:text-inverted group-data-[state=error]:bg-destructive',
            item.status === 'warning' && 'group-data-[state=warning]:text-inverted group-data-[state=warning]:bg-warning'
          ]"
        >
          <div data-slot="container" :class="ui.container({ class: [uiProp?.container, item.ui?.container] })">
            <StepperTrigger data-slot="trigger" :class="[
              ui.trigger({ class: [uiProp?.trigger, item.ui?.trigger] }),
              item.status === 'loading' && 'group-data-[state=loading]:bg-primary group-data-[state=loading]:text-inverted',
              item.status === 'error' && 'group-data-[state=error]:bg-destructive group-data-[state=error]:text-inverted',
              item.status === 'warning' && 'group-data-[state=warning]:bg-warning group-data-[state=warning]:text-inverted'
            ]">
              <StepperIndicator data-slot="indicator" :class="[
                ui.indicator({ class: [uiProp?.indicator, item.ui?.indicator] }),
                item.status === 'loading' && 'animate-spin'
              ]">
                <slot name="indicator" :item="item" :ui="ui">
                  <UIcon v-if="item.icon" :name="item.icon" data-slot="icon" :class="ui.icon({ class: [uiProp?.icon, item.ui?.icon] })" />
                  <UIcon v-else-if="item.status === 'loading'" name="i-heroicons-spinner" data-slot="icon" :class="[ui.icon({ class: [uiProp?.icon, item.ui?.icon] }), 'animate-spin']" />
                  <UIcon v-else-if="item.status === 'error'" name="i-heroicons-exclamation-circle" data-slot="icon" :class="ui.icon({ class: [uiProp?.icon, item.ui?.icon] })" />
                  <UIcon v-else-if="item.status === 'warning'" name="i-heroicons-exclamation-triangle" data-slot="icon" :class="ui.icon({ class: [uiProp?.icon, item.ui?.icon] })" />
                  <template v-else>
                    {{ count + 1 }}
                  </template>
                </slot>
              </StepperIndicator>
            </StepperTrigger>

            <StepperSeparator
              v-if="count < items.length - 1"
              data-slot="separator"
              :class="[
                ui.separator({ class: [uiProp?.separator, item.ui?.separator] }),
                // 连接线类型
                item.separatorType === 'dashed' && 'border-dashed',
                item.separatorType === 'dotted' && 'border-dotted',
                item.separatorType === 'gradient' && 'bg-gradient-to-r from-primary to-secondary',
                // 状态颜色
                item.status === 'error' && 'bg-destructive',
                item.status === 'warning' && 'bg-warning',
                // 响应式布局
                isSmallScreen && 'hidden sm:block',
                // 竖版模式自动适配
                (isSmallScreen || orientation === 'vertical') && 'h-full'
              ]"
              :style="{
                borderColor: item.separatorColor || (item.status === 'error' ? 'var(--destructive)' : item.status === 'warning' ? 'var(--warning)' : undefined),
                backgroundColor: item.separatorColor || (item.status === 'error' ? 'var(--destructive)' : item.status === 'warning' ? 'var(--warning)' : undefined)
              }"
            />
          </div>

          <div data-slot="wrapper" :class="ui.wrapper({ class: [uiProp?.wrapper, item.ui?.wrapper] })">
            <slot :name="((item.slot ? `${item.slot}-wrapper` : 'wrapper') as string)" :item="item">
              <StepperTitle v-if="item.title || !!slots[(item.slot ? `${item.slot}-title` : 'title') as string]" as="div" data-slot="title" :class="ui.title({ class: [uiProp?.title, item.ui?.title] })">
                <slot :name="((item.slot ? `${item.slot}-title` : 'title') as string)" :item="item">
                  {{ item.title }}
                </slot>
              </StepperTitle>
              <StepperDescription v-if="item.description || !!slots[(item.slot ? `${item.slot}-description` : 'description') as string]" as="div" data-slot="description" :class="ui.description({ class: [uiProp?.description, item.ui?.description] })">
                <slot :name="((item.slot ? `${item.slot}-description` : 'description') as string)" :item="item">
                  {{ item.description }}
                </slot>
              </StepperDescription>
            </slot>
          </div>
        </StepperItem>
      </template>
    </div>

    <div v-if="currentStep?.content || !!slots.content || (currentStep?.slot && !!slots[currentStep.slot as string])" data-slot="content" :class="ui.content({ class: uiProp?.content })">
      <slot
        :name="((currentStep?.slot || 'content') as string)"
        :item="currentStep"
      >
        {{ currentStep?.content }}
      </slot>
    </div>
  </StepperRoot>
</template>
