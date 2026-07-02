<template>
  <div class="space-y-1">
    <button
      type="button"
      class="flex w-full items-center gap-2 rounded-2xl px-3 py-2 text-left text-[13px] font-medium ring-1 ring-transparent transition"
      :class="
        selectedUuid === node.uuid
          ? 'bg-white/85 text-slate-900 shadow-sm ring-black/5'
          : 'text-slate-600 hover:bg-white/60'
      "
      :style="{ paddingLeft: `${12 + props.depth * 16}px` }"
      @click="emit('select', node.uuid)"
    >
      <span class="size-2 rounded-full" :style="{ background: node.color ?? '#5866ff' }" />
      {{ node.name }}
    </button>
    <CategoryTreeNode
      v-for="child in node.children"
      :key="child.uuid"
      :node="child"
      :selected-uuid="selectedUuid"
      :depth="props.depth + 1"
      @select="emit('select', $event)"
      @add-child="emit('add-child', $event)"
    />
  </div>
</template>

<script setup lang="ts">
import type { CategoryTreeNode as TreeNode } from '../../stores/categories'

defineOptions({ name: 'CategoryTreeNode' })

const props = withDefaults(
  defineProps<{
    node: TreeNode
    selectedUuid: string | null
    depth?: number
  }>(),
  { depth: 0 },
)

const emit = defineEmits<{
  (e: 'select', uuid: string): void
  (e: 'add-child', uuid: string): void
}>()
</script>
