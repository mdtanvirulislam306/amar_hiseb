<template>
  <div
    class="relative overflow-hidden rounded-2xl bg-black/5 ring-1 ring-black/5"
    :style="{ height: heightPx, width: widthPx }"
  >
    <div class="absolute inset-0 -translate-x-full animate-[shimmer_1.25s_infinite] bg-gradient-to-r from-transparent via-white/55 to-transparent" />
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    height?: number
    width?: number
  }>(),
  {
    height: 16,
    width: 120,
  },
)

const heightPx = `${props.height}px`
const widthPx = `${props.width}px`
</script>

<style scoped>
@keyframes shimmer {
  100% {
    transform: translateX(200%);
  }
}
</style>

