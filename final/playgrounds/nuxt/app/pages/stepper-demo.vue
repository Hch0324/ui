<template>
  <div class="container mx-auto py-10">
    <h1 class="text-3xl font-bold mb-8">Stepper 组件演示</h1>

    <section class="mb-12">
      <h2 class="text-2xl font-semibold mb-4">水平布局（使用 items prop）</h2>
      <UStepper
        v-model="currentStep1"
        :items="items1"
        orientation="horizontal"
        color="primary"
        size="md"
      >
        <template #content="{ item }">
          <div class="p-4 bg-muted rounded-lg mt-2">
            <h3 class="font-medium">{{ item.title }}</h3>
            <p>{{ item.description }}</p>
          </div>
        </template>
      </UStepper>
    </section>

    <section class="mb-12">
      <h2 class="text-2xl font-semibold mb-4">竖直布局（使用 Step 子组件）</h2>
      <UStepper
        v-model="currentStep2"
        orientation="vertical"
        color="secondary"
        size="md"
        class="w-1/2"
      >
        <UStep
          title="步骤 1"
          description="这是步骤 1 的描述"
          icon="i-heroicons-check-circle"
        >
          <div class="p-4 bg-muted rounded-lg">
            <p>步骤 1 的内容</p>
          </div>
        </UStep>
        <UStep
          title="步骤 2"
          description="这是步骤 2 的描述"
          icon="i-heroicons-check-circle"
        >
          <div class="p-4 bg-muted rounded-lg">
            <p>步骤 2 的内容</p>
          </div>
        </UStep>
        <UStep
          title="步骤 3"
          description="这是步骤 3 的描述"
          icon="i-heroicons-check-circle"
        >
          <div class="p-4 bg-muted rounded-lg">
            <p>步骤 3 的内容</p>
          </div>
        </UStep>
      </UStepper>
    </section>

    <section class="mb-12">
      <h2 class="text-2xl font-semibold mb-4">不同尺寸</h2>
      <div class="space-y-6">
        <div>
          <h3 class="text-lg font-medium mb-2">小尺寸</h3>
          <UStepper
            v-model="currentStep3"
            :items="items2"
            orientation="horizontal"
            color="primary"
            size="sm"
          />
        </div>
        <div>
          <h3 class="text-lg font-medium mb-2">中等尺寸</h3>
          <UStepper
            v-model="currentStep4"
            :items="items2"
            orientation="horizontal"
            color="primary"
            size="md"
          />
        </div>
        <div>
          <h3 class="text-lg font-medium mb-2">大尺寸</h3>
          <UStepper
            v-model="currentStep5"
            :items="items2"
            orientation="horizontal"
            color="primary"
            size="lg"
          />
        </div>
      </div>
    </section>

    <section class="mb-12">
      <h2 class="text-2xl font-semibold mb-4">响应式布局</h2>
      <p class="mb-4">调整浏览器窗口大小，观察布局变化：</p>
      <UStepper
        v-model="currentStep6"
        :items="items3"
        orientation="horizontal"
        color="primary"
        size="md"
      >
        <template #content="{ item }">
          <div class="p-4 bg-muted rounded-lg mt-2">
            <h3 class="font-medium">{{ item.title }}</h3>
            <p>{{ item.description }}</p>
          </div>
        </template>
      </UStepper>
    </section>

    <section class="mb-12">
      <h2 class="text-2xl font-semibold mb-4">带内容的步骤</h2>
      <UStepper
        v-model="currentStep7"
        :items="items4"
        orientation="horizontal"
        color="primary"
        size="md"
      >
        <template #content="{ item }">
          <div class="p-6 bg-muted rounded-lg mt-4">
            <h3 class="text-xl font-semibold mb-2">{{ item.title }}</h3>
            <p class="mb-4">{{ item.description }}</p>
            <div class="space-y-4">
              <p>{{ item.content }}</p>
              <div class="flex justify-end space-x-2">
                <UButton
                  variant="ghost"
                  @click="prevStep"
                  :disabled="!hasPrev"
                >
                  上一步
                </UButton>
                <UButton
                  @click="nextStep"
                  :disabled="!hasNext"
                >
                  {{ hasNext ? '下一步' : '完成' }}
                </UButton>
              </div>
            </div>
          </div>
        </template>
      </UStepper>
    </section>

    <section class="mb-12">
      <h2 class="text-2xl font-semibold mb-4">演示链接</h2>
      <ul class="space-y-2">
        <li>
          <NuxtLink to="/stepper-dynamic" class="text-primary hover:underline">
            动态增删步骤演示
          </NuxtLink>
        </li>
        <li>
          <NuxtLink to="/stepper-status" class="text-primary hover:underline">
            步骤状态演示
          </NuxtLink>
        </li>
        <li>
          <NuxtLink to="/stepper-advanced-separator" class="text-primary hover:underline">
            高级连接线演示
          </NuxtLink>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
// import NuxtLink from '#components/NuxtLink'

// 水平布局演示
const currentStep1 = ref(0)
const items1 = [
  {
    title: '步骤 1',
    description: '这是步骤 1 的描述'
  },
  {
    title: '步骤 2',
    description: '这是步骤 2 的描述'
  },
  {
    title: '步骤 3',
    description: '这是步骤 3 的描述'
  }
]

// 竖直布局演示
const currentStep2 = ref(0)

// 不同尺寸演示
const currentStep3 = ref(0)
const currentStep4 = ref(0)
const currentStep5 = ref(0)
const items2 = [
  {
    title: '步骤 1'
  },
  {
    title: '步骤 2'
  },
  {
    title: '步骤 3'
  }
]

// 响应式布局演示
const currentStep6 = ref(0)
const items3 = [
  {
    title: '步骤 1',
    description: '这是步骤 1 的描述'
  },
  {
    title: '步骤 2',
    description: '这是步骤 2 的描述'
  },
  {
    title: '步骤 3',
    description: '这是步骤 3 的描述'
  },
  {
    title: '步骤 4',
    description: '这是步骤 4 的描述'
  }
]

// 带内容的步骤演示
const currentStep7 = ref(0)
const items4 = [
  {
    title: '个人信息',
    description: '填写您的个人基本信息',
    content: '请输入您的姓名、年龄、性别等基本信息。'
  },
  {
    title: '联系信息',
    description: '填写您的联系方式',
    content: '请输入您的手机号码、邮箱地址等联系方式。'
  },
  {
    title: '确认信息',
    description: '确认您填写的所有信息',
    content: '请仔细核对您填写的所有信息，确保准确无误。'
  }
]

const hasNext = computed(() => currentStep7.value < items4.length - 1)
const hasPrev = computed(() => currentStep7.value > 0)

function nextStep() {
  if (hasNext.value) {
    currentStep7.value++
  }
}

function prevStep() {
  if (hasPrev.value) {
    currentStep7.value--
  }
}
</script>

<style scoped>
.container {
  max-width: 1200px;
}
</style>
