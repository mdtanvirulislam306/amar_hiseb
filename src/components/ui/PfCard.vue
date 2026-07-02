<template>
  <div class="rounded-[var(--pf-radius-xl)] bg-white/70 shadow-[var(--pf-shadow-soft)] ring-1 ring-black/5" :class="paddingClass">
    <slot />
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    padding?: 'none' | 'sm' | 'md'
  }>(),
  { padding: 'md' },
)

const paddingClass =
  props.padding === 'none' ? '' : props.padding === 'sm' ? 'p-3' : 'p-4'
</script>

