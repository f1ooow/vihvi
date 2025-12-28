<template>
  <div class="route-planning-wrapper">
    <iframe
      ref="iframeRef"
      src="/tools/route-planning/index.html"
      class="route-planning-iframe"
      frameborder="0"
    ></iframe>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const iframeRef = ref(null)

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
