<template>
  <button
    :type="type"
    class="inline-flex select-none items-center justify-center gap-2 rounded-2xl px-3 py-2 text-[12px] font-semibold ring-1 ring-black/5 transition will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/35"
    :class="[
      variant === 'primary' && 'bg-gradient-to-b from-slate-900 to-slate-800 text-white shadow-sm hover:translate-y-[-1px] hover:shadow-md active:translate-y-[0px]',
      variant === 'secondary' && 'bg-white/70 text-slate-900 shadow-sm hover:bg-white/85 hover:shadow active:bg-white/70',
      variant === 'ghost' && 'bg-transparent text-slate-700 hover:bg-white/60 hover:text-slate-900',
      disabled && 'pointer-events-none opacity-50',
    ]"
    :disabled="disabled"
  >
    <slot />
  </button>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    type?: 'button' | 'submit' | 'reset'
    variant?: 'primary' | 'secondary' | 'ghost'
    disabled?: boolean
  }>(),
  {
    type: 'button',
    variant: 'secondary',
    disabled: false,
  },
)
</script>

