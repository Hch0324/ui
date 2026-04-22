<template>
  <div class="container mx-auto py-10">
    <h1 class="text-3xl font-bold mb-8">Stepper 组件演示</h1>

    <!-- 水平布局 Stepper (使用 items prop) -->
    <section class="mb-12">
      <h2 class="text-2xl font-semibold mb-4">水平布局 Stepper (使用 items prop)</h2>
      <UStepper
        v-model="horizontalStep"
        :items="horizontalItems"
        orientation="horizontal"
        color="primary"
        size="md"
      />
      <div class="mt-4 flex gap-2">
        <UButton @click="horizontalStep = 0">重置</UButton>
        <UButton @click="horizontalStep = 1">步骤 2</UButton>
        <UButton @click="horizontalStep = 2">步骤 3</UButton>
      </div>
    </section>

    <!-- 竖直布局 Stepper (使用 Step 子组件) -->
    <section class="mb-12">
      <h2 class="text-2xl font-semibold mb-4">竖直布局 Stepper (使用 Step 子组件)</h2>
      <div class="flex gap-8">
        <UStepper
          v-model="verticalStep"
          orientation="vertical"
          color="secondary"
          size="md"
          class="w-1/2"
        >
          <UStep title="步骤 1" description="填写基本信息" icon="i-heroicons-user">
            <div class="p-4 bg-muted rounded-lg">
              <h3 class="font-medium mb-2">基本信息</h3>
              <p>请填写您的姓名、邮箱和电话号码。</p>
            </div>
          </UStep>
          <UStep title="步骤 2" description="选择服务" icon="i-heroicons-clipboard-check">
            <div class="p-4 bg-muted rounded-lg">
              <h3 class="font-medium mb-2">服务选择</h3>
              <p>请选择您需要的服务类型。</p>
            </div>
          </UStep>
          <UStep title="步骤 3" description="确认订单" icon="i-heroicons-check-circle" disabled>
            <div class="p-4 bg-muted rounded-lg">
              <h3 class="font-medium mb-2">确认订单</h3>
              <p>请确认您的订单信息。</p>
            </div>
          </UStep>
        </UStepper>

        <!-- 不同尺寸的 Stepper -->
        <div class="w-1/2">
          <h3 class="text-xl font-medium mb-4">不同尺寸</h3>
          <UStepper
            v-model="sizeStep"
            :items="sizeItems"
            orientation="horizontal"
            color="info"
            size="sm"
            class="mb-6"
          />
          <UStepper
            v-model="sizeStep"
            :items="sizeItems"
            orientation="horizontal"
            color="success"
            size="lg"
          />
        </div>
      </div>
    </section>

    <!-- 响应式布局演示 -->
    <section class="mb-12">
      <h2 class="text-2xl font-semibold mb-4">响应式布局演示</h2>
      <p class="mb-4">调整浏览器窗口大小，查看 Stepper 如何自动切换布局：</p>
      <UStepper
        v-model="responsiveStep"
        :items="responsiveItems"
        orientation="horizontal"
        color="warning"
        size="md"
      />
    </section>

    <!-- 带有内容的 Stepper -->
    <section class="mb-12">
      <h2 class="text-2xl font-semibold mb-4">带有内容的 Stepper</h2>
      <UStepper
        v-model="contentStep"
        :items="contentItems"
        orientation="horizontal"
        color="danger"
        size="md"
      >
        <template #content="{ item }">
          <div class="p-6 bg-muted rounded-lg mt-4">
            <h3 class="text-xl font-medium mb-2">{{ item.title }}</h3>
            <p>{{ item.description }}</p>
            <UButton class="mt-4" @click="contentStep = Math.min(contentStep + 1, contentItems.length - 1)">
              下一步
            </UButton>
          </div>
        </template>
      </UStepper>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// 水平布局数据
const horizontalStep = ref(0)
const horizontalItems = [
  {
    title: '步骤 1',
    description: '填写基本信息',
    icon: 'i-heroicons-user'
  },
  {
    title: '步骤 2',
    description: '选择服务',
    icon: 'i-heroicons-clipboard-check'
  },
  {
    title: '步骤 3',
    description: '确认订单',
    icon: 'i-heroicons-check-circle'
  }
]

// 竖直布局数据
const verticalStep = ref(0)

// 不同尺寸数据
const sizeStep = ref(0)
const sizeItems = [
  {
    title: '步骤 1',
    description: '小尺寸'
  },
  {
    title: '步骤 2',
    description: '小尺寸'
  }
]

// 响应式布局数据
const responsiveStep = ref(0)
const responsiveItems = [
  {
    title: '步骤 1',
    description: '响应式布局'
  },
  {
    title: '步骤 2',
    description: '响应式布局'
  },
  {
    title: '步骤 3',
    description: '响应式布局'
  },
  {
    title: '步骤 4',
    description: '响应式布局'
  }
]

// 带有内容的数据
const contentStep = ref(0)
const contentItems = [
  {
    title: '个人信息',
    description: '请填写您的个人信息，包括姓名、性别、出生日期等。'
  },
  {
    title: '联系方式',
    description: '请填写您的联系方式，包括电话号码、邮箱地址等。'
  },
  {
    title: '地址信息',
    description: '请填写您的地址信息，包括省市区、详细地址等。'
  }
]
</script>

<style scoped>
.container {
  max-width: 1200px;
}
</style>