<!-- eslint-disable vue/block-tag-newline -->
<script lang="ts">
import type { StepperItemProps } from 'reka-ui'
import type { VNode } from 'vue'
import type { AppConfig } from '@nuxt/schema'
import theme from '#build/ui/stepper'
import type { IconProps } from '../types'
import type { ComponentConfig } from '../types/tv'

type Stepper = ComponentConfig<typeof theme, AppConfig, 'stepper'>

export interface StepProps extends Pick<StepperItemProps, 'disabled'> {
  /**
   * The element or component this component should render as.
   * @defaultValue 'div'
   */
  as?: any
  /**
   * The title of the step.
   */
  title?: string
  /**
   * The description of the step.
   */
  description?: string
  /**
   * @IconifyIcon
   */
  icon?: IconProps['name']
  /**
   * The content of the step.
   */
  content?: string
  /**
   * A unique value for the step item.
   */
  value?: string | number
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

export type StepSlots = {
  indicator?(props: { ui: Stepper['ui'] }): VNode[]
  title?(): VNode[]
  description?(): VNode[]
  default?(): VNode[]
}

</script>

<script setup lang="ts">
import { StepperItem, StepperTrigger, StepperIndicator, StepperSeparator, StepperTitle, StepperDescription } from 'reka-ui'
import { useComponentUI } from '../composables/useComponentUI'
import { tv } from '../utils/tv'
import UIcon from './Icon.vue'

const props = withDefaults(defineProps<StepProps>(), {
  disabled: false
})
const slots = defineSlots<StepSlots>()

const uiProp = useComponentUI('stepper', props)

const ui = tv({ extend: tv(theme) })()
</script>

<template>
  <StepperItem
    :disabled="disabled"
    data-slot="item"
    :class="[
      ui.item({ class: [uiProp?.item, ui?.item, props.class] }),
      status === 'loading' && 'group-data-[state=loading]:text-inverted group-data-[state=loading]:bg-primary',
      status === 'error' && 'group-data-[state=error]:text-inverted group-data-[state=error]:bg-destructive',
      status === 'warning' && 'group-data-[state=warning]:text-inverted group-data-[state=warning]:bg-warning'
    ]"
  >
    <div data-slot="container" :class="ui.container({ class: [uiProp?.container, ui?.container] })">
      <StepperTrigger data-slot="trigger" :class="[
        ui.trigger({ class: [uiProp?.trigger, ui?.trigger] }),
        status === 'loading' && 'group-data-[state=loading]:bg-primary group-data-[state=loading]:text-inverted',
        status === 'error' && 'group-data-[state=error]:bg-destructive group-data-[state=error]:text-inverted',
        status === 'warning' && 'group-data-[state=warning]:bg-warning group-data-[state=warning]:text-inverted'
      ]">
        <StepperIndicator data-slot="indicator" :class="[
          ui.indicator({ class: [uiProp?.indicator, ui?.indicator] }),
          status === 'loading' && 'animate-spin'
        ]">
          <slot name="indicator" :ui="ui">
            <UIcon v-if="icon" :name="icon" data-slot="icon" :class="ui.icon({ class: [uiProp?.icon, ui?.icon] })" />
            <UIcon v-else-if="status === 'loading'" name="i-heroicons-spinner" data-slot="icon" :class="[ui.icon({ class: [uiProp?.icon, ui?.icon] }), 'animate-spin']" />
            <UIcon v-else-if="status === 'error'" name="i-heroicons-exclamation-circle" data-slot="icon" :class="ui.icon({ class: [uiProp?.icon, ui?.icon] })" />
            <UIcon v-else-if="status === 'warning'" name="i-heroicons-exclamation-triangle" data-slot="icon" :class="ui.icon({ class: [uiProp?.icon, ui?.icon] })" />
          </slot>
        </StepperIndicator>
      </StepperTrigger>

      <StepperSeparator
        data-slot="separator"
        :class="[
          ui.separator({ class: [uiProp?.separator, ui?.separator] }),
          // 连接线类型
          separatorType === 'dashed' && 'border-dashed',
          separatorType === 'dotted' && 'border-dotted',
          separatorType === 'gradient' && 'bg-gradient-to-r from-primary to-secondary',
          // 状态颜色
          status === 'error' && 'bg-destructive',
          status === 'warning' && 'bg-warning',
          // 竖版模式自动适配
          'h-full'
        ]"
        :style="{
          borderColor: separatorColor || (status === 'error' ? 'var(--destructive)' : status === 'warning' ? 'var(--warning)' : undefined),
          backgroundColor: separatorColor || (status === 'error' ? 'var(--destructive)' : status === 'warning' ? 'var(--warning)' : undefined)
        }"
      />
    </div>

    <div data-slot="wrapper" :class="ui.wrapper({ class: [uiProp?.wrapper, ui?.wrapper] })">
      <StepperTitle v-if="title || !!slots.title" as="div" data-slot="title" :class="ui.title({ class: [uiProp?.title, ui?.title] })">
        <slot name="title">{{ title }}</slot>
      </StepperTitle>
      <StepperDescription v-if="description || !!slots.description" as="div" data-slot="description" :class="ui.description({ class: [uiProp?.description, ui?.description] })">
        <slot name="description">{{ description }}</slot>
      </StepperDescription>
    </div>

    <div v-if="content || !!slots.default" data-slot="content" :class="ui.content({ class: [uiProp?.content, ui?.content] })">
      <slot>{{ content }}</slot>
    </div>
  </StepperItem>
</template>
