export type BudgetPeriod = 'weekly' | 'monthly'

export type Budget = {
  uuid: string
  name: string
  period: BudgetPeriod
  amountMinor: number
  currencyCode: string
  categoryUuid: string | null
  status: 'active' | 'archived'
  createdAt: string
  updatedAt: string
}

export type BudgetInput = Omit<Budget, 'uuid' | 'createdAt' | 'updatedAt'>
