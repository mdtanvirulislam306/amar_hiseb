<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="fixed inset-0 z-40 bg-black/25 backdrop-blur-[3px]" @click.self="close" />
    </Transition>

    <Transition name="slide">
      <section
        v-if="open"
        class="pf-glass-strong fixed right-5 top-5 z-50 h-[calc(100dvh-40px)] w-[560px] max-w-[calc(100vw-40px)] rounded-[var(--pf-radius-3xl)] p-4 shadow-[var(--pf-shadow-lift)] ring-1 ring-black/10"
        role="dialog"
        aria-modal="true"
        :aria-label="title ?? 'Panel'"
        @keydown.esc="close"
      >
        <header class="flex items-start gap-3">
          <div class="min-w-0 flex-1">
            <div v-if="title" class="truncate text-[13px] font-semibold tracking-tight text-slate-900">
              {{ title }}
            </div>
            <div v-if="subtitle" class="mt-1 text-[12px] text-slate-500">{{ subtitle }}</div>
          </div>
          <button class="rounded-xl px-2 py-1 text-[12px] font-semibold text-slate-500 hover:bg-black/5" @click="close">
            Close
          </button>
        </header>

        <div class="mt-4 h-[calc(100%-56px)] overflow-auto pr-1">
          <slot />
        </div>
      </section>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
defineProps<{
  open: boolean
  title?: string
  subtitle?: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

function close() {
  emit('close')
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 140ms ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-enter-active,
.slide-leave-active {
  transition: transform 180ms ease, opacity 180ms ease;
}
.slide-enter-from,
.slide-leave-to {
  transform: translateX(10px);
  opacity: 0;
}
</style>

