<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-2">
      <div class="min-w-0 flex-1">
        <div class="text-[13px] font-semibold text-slate-900">Categories</div>
        <div class="text-[12px] text-slate-500">{{ store.items.length }} categories • unlimited nesting</div>
      </div>
      <PfButton variant="primary" @click="openCreate(null)">Add category</PfButton>
    </div>

    <div class="grid grid-cols-12 gap-4">
      <div class="col-span-12 xl:col-span-5">
        <PfCard padding="md">
          <div class="text-[12px] font-medium text-slate-500">Tree</div>
          <div class="mt-3 space-y-1">
            <CategoryTreeNode
              v-for="node in store.tree"
              :key="node.uuid"
              :node="node"
              :selected-uuid="store.selectedUuid"
              @select="store.select"
              @add-child="openCreate"
            />
          </div>
        </PfCard>
      </div>

      <div class="col-span-12 xl:col-span-7">
        <PfCard v-if="store.selected" padding="md">
          <div class="flex items-start justify-between gap-3">
            <div>
              <div class="text-[13px] font-semibold text-slate-900">{{ store.selected.name }}</div>
              <div class="mt-1 text-[12px] capitalize text-slate-500">{{ store.selected.kind }}</div>
            </div>
            <div class="flex gap-2">
              <PfButton variant="ghost" @click="openEdit(store.selected)">Edit</PfButton>
              <PfButton variant="ghost" @click="store.remove(store.selected.uuid)">Delete</PfButton>
            </div>
          </div>
          <div class="mt-4 grid grid-cols-2 gap-3">
            <div class="rounded-2xl bg-white/70 p-3 ring-1 ring-black/5">
              <div class="text-[11px] text-slate-500">Color</div>
              <div class="mt-1 flex items-center gap-2">
                <div class="size-4 rounded-full" :style="{ background: store.selected.color ?? '#5866ff' }" />
                <span class="text-[13px] font-medium">{{ store.selected.color ?? '#5866ff' }}</span>
              </div>
            </div>
            <div class="rounded-2xl bg-white/70 p-3 ring-1 ring-black/5">
              <div class="text-[11px] text-slate-500">Children</div>
              <div class="mt-1 text-[13px] font-medium">{{ childCount(store.selected.uuid) }}</div>
            </div>
          </div>
          <PfButton class="mt-4" variant="secondary" @click="openCreate(store.selected.uuid)">Add child category</PfButton>
        </PfCard>
        <PfCard v-else padding="md">
          <div class="text-[13px] text-slate-500">Select a category from the tree</div>
        </PfCard>
      </div>
    </div>
  </div>

  <PfSlideover :open="slideOpen" :title="editing ? 'Edit category' : 'New category'" @close="slideOpen = false">
    <form class="space-y-3" @submit.prevent="save">
      <PfInput v-model="form.name" label="Name" placeholder="e.g. Food" />
      <label class="block">
        <span class="mb-1 block text-[11px] font-medium text-slate-500">Kind</span>
        <select v-model="form.kind" class="w-full rounded-2xl bg-white/70 px-3 py-2 text-[13px] ring-1 ring-black/10">
          <option value="expense">Expense</option>
          <option value="income">Income</option>
          <option value="transfer">Transfer</option>
        </select>
      </label>
      <PfInput v-model="form.color" label="Color" placeholder="#5866ff" />
      <PfButton type="submit" variant="primary" class="w-full">{{ editing ? 'Save' : 'Create' }}</PfButton>
    </form>
  </PfSlideover>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import type { Category, CategoryKind } from '../types/categories'
import { useCategoriesStore } from '../stores/categories'
import CategoryTreeNode from '../components/categories/CategoryTreeNode.vue'
import PfButton from '../components/ui/PfButton.vue'
import PfCard from '../components/ui/PfCard.vue'
import PfInput from '../components/ui/PfInput.vue'
import PfSlideover from '../components/ui/PfSlideover.vue'

const store = useCategoriesStore()
const slideOpen = ref(false)
const editing = ref<Category | null>(null)
const parentUuid = ref<string | null>(null)
const form = reactive({ name: '', kind: 'expense' as CategoryKind, color: '#5866ff' })

onMounted(() => store.load())

function childCount(uuid: string) {
  return store.items.filter((c) => c.parentUuid === uuid).length
}

function openCreate(parent: string | null) {
  editing.value = null
  parentUuid.value = parent
  form.name = ''
  form.kind = 'expense'
  form.color = '#5866ff'
  slideOpen.value = true
}

function openEdit(cat: Category) {
  editing.value = cat
  parentUuid.value = cat.parentUuid
  form.name = cat.name
  form.kind = cat.kind
  form.color = cat.color ?? '#5866ff'
  slideOpen.value = true
}

function save() {
  if (editing.value) {
    store.update(editing.value.uuid, { name: form.name, kind: form.kind, color: form.color })
  } else {
    store.create({ name: form.name, kind: form.kind, color: form.color, parentUuid: parentUuid.value })
  }
  slideOpen.value = false
}
</script>
