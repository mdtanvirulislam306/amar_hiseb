import { reactive } from 'vue'

export type ToastTone = 'neutral' | 'success' | 'warning' | 'danger'

export type Toast = {
  id: string
  title: string
  message?: string
  tone: ToastTone
  createdAt: number
  timeoutMs: number
  action?: { label: string; run: () => void }
}

const state = reactive<{ toasts: Toast[] }>({ toasts: [] })

function uid() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16)
}

export function useToasts() {
  function push(input: Omit<Toast, 'id' | 'createdAt'>) {
    const toast: Toast = { ...input, id: uid(), createdAt: Date.now() }
    state.toasts.unshift(toast)
    window.setTimeout(() => dismiss(toast.id), toast.timeoutMs)
    return toast.id
  }

  function dismiss(id: string) {
    const idx = state.toasts.findIndex((t) => t.id === id)
    if (idx >= 0) state.toasts.splice(idx, 1)
  }

  return { toasts: state.toasts, push, dismiss }
}

