import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import dayjs from 'dayjs'
import type { Budget, BudgetInput } from '../types/budgets'
import * as localDb from '../db/localDb'
import { useTransactionsStore } from './transactions'
import { useCategoriesStore } from './categories'
import { useToasts } from '../composables/useToasts'

export type BudgetWithProgress = Budget & {
  spentMinor: number
  pct: number
  overBudget: boolean
  categoryName?: string
}

export const useBudgetsStore = defineStore('budgets', () => {
  const { push } = useToasts()
  const items = ref<Budget[]>([])

  const withProgress = computed((): BudgetWithProgress[] => {
    const txStore = useTransactionsStore()
    const catStore = useCategoriesStore()
    const monthStart = dayjs().startOf('month')

    return items.value.map((b) => {
      const spent = txStore.items
        .filter((t) => {
          if (t.amountMinor >= 0) return false
          if (!dayjs(t.dateTime).isAfter(monthStart.subtract(1, 'day'))) return false
          if (b.categoryUuid) return t.categoryUuid === b.categoryUuid
          return true
        })
        .reduce((s, t) => s + Math.abs(t.amountMinor), 0)

      const pct = b.amountMinor > 0 ? Math.min(100, Math.round((spent / b.amountMinor) * 100)) : 0
      const cat = b.categoryUuid ? catStore.getByUuid(b.categoryUuid) : null
      return {
        ...b,
        spentMinor: spent,
        pct,
        overBudget: spent > b.amountMinor,
        categoryName: cat?.name,
      }
    })
  })

  function load() {
    items.value = localDb.listBudgets()
  }

  function create(input: BudgetInput) {
    const b = localDb.createBudget(input)
    items.value = localDb.listBudgets()
    push({ title: 'Budget created', message: b.name, tone: 'success', timeoutMs: 2200 })
    return b
  }

  function update(uuid: string, patch: Partial<BudgetInput>) {
    const b = localDb.updateBudget(uuid, patch)
    if (b) {
      items.value = localDb.listBudgets()
      push({ title: 'Budget updated', message: b.name, tone: 'success', timeoutMs: 2200 })
    }
    return b
  }

  function archive(uuid: string) {
    const b = localDb.archiveBudget(uuid)
    if (b) {
      items.value = localDb.listBudgets()
      push({ title: 'Budget archived', message: b.name, tone: 'neutral', timeoutMs: 2200 })
    }
  }

  return { items, withProgress, load, create, update, archive }
})
