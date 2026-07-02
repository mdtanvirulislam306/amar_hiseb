<template>
  <label class="block">
    <span v-if="label" class="mb-1 block text-[11px] font-medium text-slate-500">{{ label }}</span>
    <input
      :value="modelValue"
      :placeholder="placeholder"
      :type="type"
      :disabled="disabled"
      class="w-full rounded-2xl bg-white/70 px-3 py-2 text-[13px] text-slate-900 shadow-sm ring-1 ring-black/10 placeholder:text-slate-400 focus:bg-white/80 focus:ring-indigo-500/40 disabled:opacity-50"
      @input="onInput"
    />
    <span v-if="hint" class="mt-1 block text-[11px] text-slate-500">{{ hint }}</span>
  </label>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue: string
    label?: string
    hint?: string
    placeholder?: string
    type?: string
    disabled?: boolean
  }>(),
  {
    label: undefined,
    hint: undefined,
    placeholder: undefined,
    type: 'text',
    disabled: false,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

function onInput(e: Event) {
  emit('update:modelValue', (e.target as HTMLInputElement).value)
}
</script>

