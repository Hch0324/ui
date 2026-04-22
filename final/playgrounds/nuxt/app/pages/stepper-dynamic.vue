<template>
  <div class="container mx-auto py-10">
    <h1 class="text-3xl font-bold mb-8">动态增删步骤演示</h1>

    <section class="mb-12">
      <h2 class="text-2xl font-semibold mb-4">动态增删步骤</h2>

      <UStepper
        v-model="currentStep"
        :items="dynamicItems"
        orientation="horizontal"
        color="primary"
        size="md"
        class="mb-6"
      />

      <div class="flex flex-wrap gap-3">
        <UButton @click="addStep">添加步骤</UButton>
        <UButton @click="removeStep" :disabled="dynamicItems.length <= 1">删除步骤</UButton>
        <UButton @click="insertStep">插入步骤</UButton>
        <UButton @click="clearSteps" :disabled="dynamicItems.length === 0">清空步骤</UButton>
      </div>

      <div class="mt-6">
        <h3 class="text-lg font-medium mb-2">当前步骤: {{ currentStep + 1 }}</h3>
        <p>步骤数量: {{ dynamicItems.length }}</p>
      </div>
    </section>

    <section class="mb-12">
      <h2 class="text-2xl font-semibold mb-4">保持激活步骤</h2>
      <p class="mb-4">尝试在不同位置添加或删除步骤，观察当前激活的步骤是否保持不变：</p>

      <UStepper
        v-model="persistentStep"
        :items="persistentItems"
        orientation="vertical"
        color="secondary"
        size="md"
        class="w-1/2 mb-6"
      >
        <template #content="{ item }">
          <div class="p-4 bg-muted rounded-lg mt-2">
            <h3 class="font-medium">{{ item.title }}</h3>
            <p>{{ item.description }}</p>
          </div>
        </template>
      </UStepper>

      <div class="flex flex-wrap gap-3">
        <UButton @click="addPersistentStep">添加步骤</UButton>
        <UButton @click="removePersistentStep" :disabled="persistentItems.length <= 1">删除步骤</UButton>
        <UButton @click="insertPersistentStep">在当前步骤前插入</UButton>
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
import { ref, computed } from 'vue'
// import NuxtLink from '#components/NuxtLink'

// 动态步骤演示
const currentStep = ref(0)
const dynamicItems = ref([
  {
    value: 'step-1',
    title: '步骤 1',
    description: '初始步骤 1'
  },
  {
    value: 'step-2',
    title: '步骤 2',
    description: '初始步骤 2'
  },
  {
    value: 'step-3',
    title: '步骤 3',
    description: '初始步骤 3'
  }
])

let stepCounter = 4

function addStep() {
  dynamicItems.value.push({
    value: `step-${stepCounter}`,
    title: `步骤 ${stepCounter}`,
    description: `新添加的步骤 ${stepCounter}`
  })
  stepCounter++
}

function removeStep() {
  if (dynamicItems.value.length > 1) {
    // 如果删除的是当前步骤，调整当前步骤索引
    if (currentStep.value >= dynamicItems.value.length - 1) {
      currentStep.value = dynamicItems.value.length - 2
    }
    dynamicItems.value.pop()
  }
}

function insertStep() {
  const newStep = {
    value: `step-${stepCounter}`,
    title: `步骤 ${stepCounter}`,
    description: `插入的步骤 ${stepCounter}`
  }
  dynamicItems.value.splice(currentStep.value + 1, 0, newStep)
  stepCounter++
}

function clearSteps() {
  dynamicItems.value = []
  currentStep.value = 0
}

// 保持激活步骤演示
const persistentStep = ref(1) // 初始激活步骤 2
const persistentItems = ref([
  {
    value: 'persistent-1',
    title: '步骤 1',
    description: '持久步骤 1'
  },
  {
    value: 'persistent-2',
    title: '步骤 2',
    description: '持久步骤 2（当前激活）'
  },
  {
    value: 'persistent-3',
    title: '步骤 3',
    description: '持久步骤 3'
  }
])

let persistentStepCounter = 4

function addPersistentStep() {
  persistentItems.value.push({
    value: `persistent-${persistentStepCounter}`,
    title: `步骤 ${persistentStepCounter}`,
    description: `新添加的持久步骤 ${persistentStepCounter}`
  })
  persistentStepCounter++
}

function removePersistentStep() {
  if (persistentItems.value.length > 1) {
    persistentItems.value.pop()
    // currentStepIndex 计算属性会自动调整到有效范围
  }
}

function insertPersistentStep() {
  const newStep = {
    value: `persistent-${persistentStepCounter}`,
    title: `步骤 ${persistentStepCounter}`,
    description: `插入的持久步骤 ${persistentStepCounter}`
  }
  persistentItems.value.splice(persistentStep.value, 0, newStep)
  // 插入后，当前步骤索引自动指向新插入的步骤
  persistentStep.value++
  persistentStepCounter++
}
</script>

<style scoped>
.container {
  max-width: 1200px;
}
</style>
