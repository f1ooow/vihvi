<template>
  <div class="tool-wrapper">
    <iframe :src="iframeSrc" class="tool-iframe" frameborder="0" sandbox="allow-scripts allow-same-origin allow-forms allow-popups" />
  </div>
</template>

<script setup>
import { computed } from 'vue'

const iframeSrc = computed(() => import.meta.env.BASE_URL + 'tools/cold-chain-multimodal/index.html')
</script>

<style scoped>
.tool-wrapper {
  width: 100%;
  height: 100%;
  overflow: hidden;
}
.tool-iframe {
  width: 100%;
  height: 100%;
  border: none;
}
</style>
