<template>
  <div class="route-planning-wrapper">
    <iframe
      ref="iframeRef"
      :src="iframeSrc"
      class="route-planning-iframe"
      frameborder="0"
    ></iframe>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const iframeRef = ref(null)

// 计算 iframe src，适配开发/生产环境路径
const iframeSrc = computed(() => {
  // 使用 BASE_URL 确保在任意路由下都能正确解析
  return import.meta.env.BASE_URL + 'tools/route-planning/index.html'
})

// 通知父组件隐藏侧边栏
const emit = defineEmits(['toggle-sidebar'])

onMounted(() => {
  // 进入页面时收起侧边栏
  emit('toggle-sidebar', false)
})

onUnmounted(() => {
  // 离开页面时恢复侧边栏
  emit('toggle-sidebar', true)
})
</script>

<style scoped>
.route-planning-wrapper {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.route-planning-iframe {
  width: 100%;
  height: 100%;
  border: none;
}
</style>
