<template>
  <div class="container mx-auto py-10">
    <h1 class="text-3xl font-bold mb-8">高级连接线演示</h1>

    <section class="mb-12">
      <h2 class="text-2xl font-semibold mb-4">连接线类型</h2>
      <p class="mb-6">展示不同类型的连接线，包括实线、虚线、点线和渐变线：</p>

      <UStepper
        v-model="currentStep"
        :items="separatorItems"
        orientation="horizontal"
        color="primary"
        size="md"
        class="mb-6"
      />
    </section>

    <section class="mb-12">
      <h2 class="text-2xl font-semibold mb-4">状态分段变色</h2>
      <p class="mb-6">展示按状态分段变色的连接线：</p>

      <UStepper
        v-model="statusStep"
        :items="statusItems"
        orientation="horizontal"
        color="primary"
        size="md"
        class="mb-6"
      />
    </section>

    <section class="mb-12">
      <h2 class="text-2xl font-semibold mb-4">竖版模式</h2>
      <p class="mb-6">展示竖版模式的连接线，自动适配长度：</p>

      <div class="flex flex-col md:flex-row gap-8">
        <UStepper
          v-model="verticalStep"
          :items="verticalItems"
          orientation="vertical"
          color="secondary"
          size="md"
          class="w-64"
        >
          <template #content="{ item }">
            <div class="p-4 bg-muted rounded-lg mt-2">
              <p>{{ item.description }}</p>
            </div>
          </template>
        </UStepper>

        <UStepper
          v-model="verticalStep2"
          orientation="vertical"
          color="tertiary"
          size="md"
          class="w-64"
        >
          <UStep
            title="步骤 1"
            description="这是一个正常的步骤"
            separatorType="dashed"
          >
            <div class="p-4 bg-muted rounded-lg">
              <p>这是步骤 1 的内容</p>
            </div>
          </UStep>
          <UStep
            title="步骤 2"
            description="这是一个错误的步骤"
            status="error"
            separatorType="dotted"
          >
            <div class="p-4 bg-muted rounded-lg">
              <p>这是步骤 2 的内容</p>
            </div>
          </UStep>
          <UStep
            title="步骤 3"
            description="这是一个警告的步骤"
            status="warning"
            separatorType="gradient"
          >
            <div class="p-4 bg-muted rounded-lg">
              <p>这是步骤 3 的内容</p>
            </div>
          </UStep>
          <UStep
            title="步骤 4"
            description="这是一个正常的步骤"
          >
            <div class="p-4 bg-muted rounded-lg">
              <p>这是步骤 4 的内容</p>
            </div>
          </UStep>
        </UStepper>
      </div>
    </section>

    <section class="mb-12">
      <h2 class="text-2xl font-semibold mb-4">响应式布局</h2>
      <p class="mb-6">调整浏览器窗口大小，观察连接线的响应式变化：</p>

      <UStepper
        v-model="responsiveStep"
        :items="responsiveItems"
        orientation="horizontal"
        color="primary"
        size="md"
        class="mb-6"
      />
      <p class="text-sm text-muted">在小屏幕上，连接线会自动隐藏，步骤会垂直排列。</p>
    </section>

    <section class="mb-12">
      <h2 class="text-2xl font-semibold mb-4">自定义颜色</h2>
      <p class="mb-6">展示自定义颜色的连接线：</p>

      <UStepper
        v-model="customColorStep"
        :items="customColorItems"
        orientation="horizontal"
        color="primary"
        size="md"
        class="mb-6"
      />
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

// 连接线类型演示
const currentStep = ref(0)
const separatorItems = ref([
  {
    value: 'step-1',
    title: '实线',
    description: '默认实线连接线',
    separatorType: 'solid'
  },
  {
    value: 'step-2',
    title: '虚线',
    description: '虚线连接线',
    separatorType: 'dashed'
  },
  {
    value: 'step-3',
    title: '点线',
    description: '点线连接线',
    separatorType: 'dotted'
  },
  {
    value: 'step-4',
    title: '渐变线',
    description: '渐变连接线',
    separatorType: 'gradient'
  }
])

// 状态分段变色演示
const statusStep = ref(0)
const statusItems = ref([
  {
    value: 'step-1',
    title: '正常步骤',
    description: '正常状态的连接线'
  },
  {
    value: 'step-2',
    title: '错误步骤',
    description: '错误状态的连接线',
    status: 'error'
  },
  {
    value: 'step-3',
    title: '警告步骤',
    description: '警告状态的连接线',
    status: 'warning'
  },
  {
    value: 'step-4',
    title: '正常步骤',
    description: '正常状态的连接线'
  }
])

// 竖版模式演示
const verticalStep = ref(0)
const verticalItems = ref([
  {
    value: 'step-1',
    title: '步骤 1',
    description: '这是一个正常的步骤'
  },
  {
    value: 'step-2',
    title: '步骤 2',
    description: '这是一个错误的步骤',
    status: 'error'
  },
  {
    value: 'step-3',
    title: '步骤 3',
    description: '这是一个警告的步骤',
    status: 'warning'
  },
  {
    value: 'step-4',
    title: '步骤 4',
    description: '这是一个正常的步骤'
  }
])

const verticalStep2 = ref(0)

// 响应式布局演示
const responsiveStep = ref(0)
const responsiveItems = ref([
  {
    value: 'step-1',
    title: '步骤 1',
    description: '响应式布局测试'
  },
  {
    value: 'step-2',
    title: '步骤 2',
    description: '调整窗口大小查看效果'
  },
  {
    value: 'step-3',
    title: '步骤 3',
    description: '小屏幕会自动调整'
  },
  {
    value: 'step-4',
    title: '步骤 4',
    description: '连接线会自动隐藏'
  }
])

// 自定义颜色演示
const customColorStep = ref(0)
const customColorItems = ref([
  {
    value: 'step-1',
    title: '红色连接线',
    description: '自定义红色连接线',
    separatorColor: '#ef4444'
  },
  {
    value: 'step-2',
    title: '蓝色连接线',
    description: '自定义蓝色连接线',
    separatorColor: '#3b82f6'
  },
  {
    value: 'step-3',
    title: '绿色连接线',
    description: '自定义绿色连接线',
    separatorColor: '#10b981'
  },
  {
    value: 'step-4',
    title: '紫色连接线',
    description: '自定义紫色连接线',
    separatorColor: '#8b5cf6'
  }
])
</script>

<style scoped>
.container {
  max-width: 1200px;
}
</style>
