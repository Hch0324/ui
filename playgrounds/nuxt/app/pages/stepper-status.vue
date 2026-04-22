<template>
  <div class="container mx-auto py-10">
    <h1 class="text-3xl font-bold mb-8">步骤状态演示</h1>

    <section class="mb-12">
      <h2 class="text-2xl font-semibold mb-4">状态演示</h2>
      <p class="mb-6">展示不同状态的步骤条，包括加载中、校验错误和警告状态：</p>

      <UStepper
        v-model="currentStep"
        :items="statusItems"
        orientation="horizontal"
        color="primary"
        size="md"
        class="mb-6"
      >
        <template #content="{ item }">
          <div class="p-4 bg-muted rounded-lg mt-2">
            <h3 class="font-medium">{{ item.title }}</h3>
            <p>{{ item.description }}</p>
            <div v-if="item.status" class="mt-2">
              <span v-if="item.status === 'loading'" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                加载中
              </span>
              <span v-else-if="item.status === 'error'" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-destructive/10 text-destructive">
                校验错误
              </span>
              <span v-else-if="item.status === 'warning'" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-warning/10 text-warning">
                警告
              </span>
            </div>
          </div>
        </template>
      </UStepper>

      <div class="flex flex-wrap gap-3">
        <UButton @click="toggleLoading">切换加载状态</UButton>
        <UButton @click="toggleError">切换错误状态</UButton>
        <UButton @click="toggleWarning">切换警告状态</UButton>
        <UButton @click="resetStatus">重置所有状态</UButton>
      </div>
    </section>

    <section class="mb-12">
      <h2 class="text-2xl font-semibold mb-4">Step 子组件状态</h2>
      <p class="mb-6">使用 Step 子组件展示不同状态：</p>

      <UStepper
        v-model="stepComponentCurrentStep"
        orientation="vertical"
        color="secondary"
        size="md"
        class="w-1/2 mb-6"
      >
        <UStep
          title="正常步骤"
          description="这是一个正常的步骤"
        >
          <div class="p-4 bg-muted rounded-lg">
            <p>这是正常步骤的内容</p>
          </div>
        </UStep>

        <UStep
          title="加载中步骤"
          description="这是一个加载中的步骤"
          :status="stepComponentStatus.loading"
        >
          <div class="p-4 bg-muted rounded-lg">
            <p>这是加载中步骤的内容</p>
          </div>
        </UStep>

        <UStep
          title="错误步骤"
          description="这是一个校验错误的步骤"
          :status="stepComponentStatus.error"
        >
          <div class="p-4 bg-muted rounded-lg">
            <p>这是错误步骤的内容</p>
          </div>
        </UStep>

        <UStep
          title="警告步骤"
          description="这是一个警告状态的步骤"
          :status="stepComponentStatus.warning"
        >
          <div class="p-4 bg-muted rounded-lg">
            <p>这是警告步骤的内容</p>
          </div>
        </UStep>
      </UStepper>

      <div class="flex flex-wrap gap-3">
        <UButton @click="toggleStepComponentLoading">切换加载状态</UButton>
        <UButton @click="toggleStepComponentError">切换错误状态</UButton>
        <UButton @click="toggleStepComponentWarning">切换警告状态</UButton>
        <UButton @click="resetStepComponentStatus">重置所有状态</UButton>
      </div>
    </section>

    <section class="mb-12">
      <h2 class="text-2xl font-semibold mb-4">返回演示主页</h2>
      <NuxtLink to="/stepper-demo" class="text-primary hover:underline">
        回到 Stepper 组件演示主页
      </NuxtLink>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
// import NuxtLink from '#components/NuxtLink'

// 状态演示
const currentStep = ref(0)
const statusItems = ref([
  {
    value: 'step-1',
    title: '步骤 1',
    description: '这是一个正常的步骤'
  },
  {
    value: 'step-2',
    title: '步骤 2',
    description: '这是一个加载中的步骤',
    status: 'loading'
  },
  {
    value: 'step-3',
    title: '步骤 3',
    description: '这是一个校验错误的步骤',
    status: 'error'
  },
  {
    value: 'step-4',
    title: '步骤 4',
    description: '这是一个警告状态的步骤',
    status: 'warning'
  },
  {
    value: 'step-5',
    title: '步骤 5',
    description: '这是一个正常的步骤'
  }
])

function toggleLoading() {
  const item = statusItems.value[1]
  item.status = item.status === 'loading' ? undefined : 'loading'
}

function toggleError() {
  const item = statusItems.value[2]
  item.status = item.status === 'error' ? undefined : 'error'
}

function toggleWarning() {
  const item = statusItems.value[3]
  item.status = item.status === 'warning' ? undefined : 'warning'
}

function resetStatus() {
  statusItems.value.forEach(item => {
    item.status = undefined
  })
  // 恢复初始状态
  statusItems.value[1].status = 'loading'
  statusItems.value[2].status = 'error'
  statusItems.value[3].status = 'warning'
}

// Step 子组件状态演示
const stepComponentCurrentStep = ref(0)
const stepComponentStatus = ref({
  loading: 'loading',
  error: 'error',
  warning: 'warning'
})

function toggleStepComponentLoading() {
  stepComponentStatus.value.loading = stepComponentStatus.value.loading === 'loading' ? undefined : 'loading'
}

function toggleStepComponentError() {
  stepComponentStatus.value.error = stepComponentStatus.value.error === 'error' ? undefined : 'error'
}

function toggleStepComponentWarning() {
  stepComponentStatus.value.warning = stepComponentStatus.value.warning === 'warning' ? undefined : 'warning'
}

function resetStepComponentStatus() {
  stepComponentStatus.value = {
    loading: 'loading',
    error: 'error',
    warning: 'warning'
  }
}
</script>

<style scoped>
.container {
  max-width: 1200px;
}
</style>
