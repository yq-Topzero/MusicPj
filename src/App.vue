<script setup>
import { RouterView } from 'vue-router'
import MusicPlayer from './components/MusicPlayer.vue'
</script>

<template>
  <RouterView />
</template>

<style>
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen,
    Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
}

html, body {
  overflow: hidden;
  height: 100%;
}

/* 确保内容区域可滚动 */
.content {
  overflow-y: auto;
  height: 100vh;
}
</style>