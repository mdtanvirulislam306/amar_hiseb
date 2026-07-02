<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="fixed inset-0 z-40 bg-black/25 backdrop-blur-[3px]" @click.self="close" />
    </Transition>

    <Transition name="pop">
      <div v-if="open" class="fixed inset-0 z-50 grid place-items-center p-5">
        <div
          ref="panelEl"
          class="pf-glass-strong w-full max-w-[560px] rounded-[var(--pf-radius-3xl)] p-4 shadow-[var(--pf-shadow-lift)] ring-1 ring-black/10"
          role="dialog"
          aria-modal="true"
          :aria-label="title ?? 'Dialog'"
          @keydown.esc="close"
        >
          <div class="flex items-start gap-3">
            <div class="min-w-0 flex-1">
              <div v-if="title" class="truncate text-[13px] font-semibold tracking-tight text-slate-900">
                {{ title }}
              </div>
              <div v-if="subtitle" class="mt-1 text-[12px] text-slate-500">{{ subtitle }}</div>
            </div>
            <button class="rounded-xl px-2 py-1 text-[12px] font-semibold text-slate-500 hover:bg-black/5" @click="close">
              Close
            </button>
          </div>

          <div class="mt-4">
            <slot />
          </div>

          <div v-if="$slots.footer" class="mt-4 flex items-center justify-end gap-2">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'

const props = defineProps<{
  open: boolean
  title?: string
  subtitle?: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const panelEl = ref<HTMLDivElement | null>(null)

function close() {
  emit('close')
}

watch(
  () => props.open,
  (v) => {
    if (v) {
      requestAnimationFrame(() => panelEl.value?.focus?.())
    }
  },
)

onMounted(() => {
  // Ensure keyboard focus ring works when opened.
})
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

.pop-enter-active,
.pop-leave-active {
  transition: transform 180ms ease, opacity 180ms ease;
}
.pop-enter-from,
.pop-leave-to {
  transform: scale(0.985) translateY(8px);
  opacity: 0;
}
</style>

