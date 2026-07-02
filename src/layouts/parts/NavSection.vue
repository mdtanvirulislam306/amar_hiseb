<template>
  <section class="px-2">
    <div class="mb-2 text-[11px] font-medium uppercase tracking-wider text-slate-400">{{ title }}</div>
    <div class="flex flex-col gap-1">
      <RouterLink
        v-for="item in items"
        :key="item.to"
        :to="item.to"
        class="group flex items-center gap-3 rounded-2xl px-3 py-2 text-[13px] font-medium ring-1 ring-transparent transition"
        :class="
          isActive(item.to)
            ? 'bg-white/80 text-slate-900 shadow-sm ring-black/5'
            : 'text-slate-600 hover:bg-white/60 hover:text-slate-900 hover:ring-black/5'
        "
      >
        <component :is="item.icon" class="size-4 opacity-80" aria-hidden="true" />
        <span class="truncate">{{ item.label }}</span>
      </RouterLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'
import type { NavItem } from '../../constants/nav'

const props = defineProps<{
  title: string
  items: NavItem[]
}>()

const route = useRoute()

function isActive(to: string) {
  return route.path === to
}
</script>

