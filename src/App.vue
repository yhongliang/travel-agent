<template>
  <div id="app-root">
    <FontSizeToggle />
    <router-view v-slot="{ Component, route }">
      <transition :name="route.meta.transition || 'fade'" mode="out-in">
        <component :is="Component" :key="route.path" />
      </transition>
    </router-view>
  </div>
</template>

<script setup>
import FontSizeToggle from '@/components/FontSizeToggle.vue'
</script>

<style lang="scss">
#app-root {
  min-height: 100vh;
  min-height: 100dvh;
  background: $bg-page;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.font-toggle {
  position: fixed;
  top: 12px;
  right: 12px;
  z-index: 500;
}
</style>
