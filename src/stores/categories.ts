import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Category, CategoryInput } from '../types/categories'
import * as localDb from '../db/localDb'
import { useToasts } from '../composables/useToasts'

export type CategoryTreeNode = Category & { children: CategoryTreeNode[] }

function buildTree(categories: Category[], parentUuid: string | null = null): CategoryTreeNode[] {
  return categories
    .filter((c) => c.parentUuid === parentUuid)
    .map((c) => ({ ...c, children: buildTree(categories, c.uuid) }))
}

export const useCategoriesStore = defineStore('categories', () => {
  const { push } = useToasts()
  const items = ref<Category[]>([])
  const selectedUuid = ref<string | null>(null)

  const tree = computed(() => buildTree(items.value))
  const selected = computed(() => items.value.find((c) => c.uuid === selectedUuid.value) ?? null)
  const expenseCategories = computed(() => items.value.filter((c) => c.kind === 'expense'))
  const incomeCategories = computed(() => items.value.filter((c) => c.kind === 'income'))

  function load() {
    items.value = localDb.listCategories()
    if (!selectedUuid.value && items.value.length) selectedUuid.value = items.value[0].uuid
  }

  function select(uuid: string) {
    selectedUuid.value = uuid
  }

  function create(input: CategoryInput) {
    const cat = localDb.createCategory(input)
    items.value = localDb.listCategories()
    selectedUuid.value = cat.uuid
    push({ title: 'Category created', message: cat.name, tone: 'success', timeoutMs: 2200 })
    return cat
  }

  function update(uuid: string, patch: Partial<CategoryInput>) {
    const cat = localDb.updateCategory(uuid, patch)
    if (cat) {
      items.value = localDb.listCategories()
      push({ title: 'Category updated', message: cat.name, tone: 'success', timeoutMs: 2200 })
    }
    return cat
  }

  function remove(uuid: string) {
    const cat = items.value.find((c) => c.uuid === uuid)
    localDb.deleteCategory(uuid)
    items.value = localDb.listCategories()
    if (selectedUuid.value === uuid) selectedUuid.value = items.value[0]?.uuid ?? null
    push({ title: 'Category deleted', message: cat?.name ?? '', tone: 'neutral', timeoutMs: 2200 })
  }

  function getByUuid(uuid: string) {
    return items.value.find((c) => c.uuid === uuid)
  }

  return {
    items,
    tree,
    selected,
    selectedUuid,
    expenseCategories,
    incomeCategories,
    load,
    select,
    create,
    update,
    remove,
    getByUuid,
  }
})
