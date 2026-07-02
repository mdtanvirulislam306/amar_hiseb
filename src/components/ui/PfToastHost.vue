<template>
  <Teleport to="body">
    <div class="pointer-events-none fixed bottom-5 right-5 z-50 w-[360px] max-w-[calc(100vw-40px)] space-y-2">
      <TransitionGroup name="toast">
        <div
          v-for="t in toasts"
          :key="t.id"
          class="pointer-events-auto rounded-[var(--pf-radius-xl)] bg-white/75 p-3 shadow-[var(--pf-shadow-lift)] ring-1 ring-black/10 backdrop-blur"
        >
          <div class="flex items-start gap-3">
            <div class="mt-0.5 size-2 rounded-full" :class="toneDot(t.tone)" />
            <div class="min-w-0 flex-1">
              <div class="truncate text-[13px] font-semibold text-slate-900">{{ t.title }}</div>
              <div v-if="t.message" class="mt-1 text-[12px] text-slate-600">{{ t.message }}</div>
              <div v-if="t.action" class="mt-2">
                <button
                  class="rounded-xl bg-slate-900 px-2 py-1 text-[12px] font-semibold text-white shadow-sm"
                  type="button"
                  @click="runAction(t)"
                >
                  {{ t.action.label }}
                </button>
              </div>
            </div>
            <button
              class="rounded-xl px-2 py-1 text-[12px] font-medium text-slate-500 hover:bg-black/5"
              type="button"
              @click="dismiss(t.id)"
            >
              Close
            </button>
          </div>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { useToasts, type ToastTone } from '../../composables/useToasts'

const { toasts, dismiss } = useToasts()

function toneDot(tone: ToastTone) {
  if (tone === 'success') return 'bg-emerald-500'
  if (tone === 'warning') return 'bg-amber-500'
  if (tone === 'danger') return 'bg-rose-500'
  return 'bg-slate-400'
}

function runAction(t: { action?: { run: () => void } }) {
  t.action?.run()
}
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: transform 160ms ease, opacity 160ms ease;
}
.toast-enter-from,
.toast-leave-to {
  transform: translateY(8px);
  opacity: 0;
}
</style>

