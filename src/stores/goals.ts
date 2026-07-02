import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Goal, GoalInput } from '../types/goals'
import * as localDb from '../db/localDb'
import { useToasts } from '../composables/useToasts'

export type GoalWithProgress = Goal & { pct: number }

export const useGoalsStore = defineStore('goals', () => {
  const { push } = useToasts()
  const items = ref<Goal[]>([])

  const withProgress = computed((): GoalWithProgress[] =>
    items.value.map((g) => ({
      ...g,
      pct: g.targetAmountMinor > 0 ? Math.min(100, Math.round((g.currentAmountMinor / g.targetAmountMinor) * 100)) : 0,
    })),
  )

  function load() {
    items.value = localDb.listGoals()
  }

  function create(input: GoalInput) {
    const g = localDb.createGoal(input)
    items.value = localDb.listGoals()
    push({ title: 'Goal created', message: g.name, tone: 'success', timeoutMs: 2200 })
    return g
  }

  function contribute(goalUuid: string, amountMinor: number, notes?: string) {
    const g = localDb.addGoalContribution(goalUuid, amountMinor, notes)
    if (g) {
      items.value = localDb.listGoals()
      push({
        title: g.status === 'completed' ? 'Goal achieved!' : 'Contribution added',
        message: g.name,
        tone: g.status === 'completed' ? 'success' : 'neutral',
        timeoutMs: 2600,
      })
    }
    return g
  }

  function archive(uuid: string) {
    const g = localDb.archiveGoal(uuid)
    if (g) {
      items.value = localDb.listGoals()
      push({ title: 'Goal archived', message: g.name, tone: 'neutral', timeoutMs: 2200 })
    }
  }

  return { items, withProgress, load, create, contribute, archive }
})
