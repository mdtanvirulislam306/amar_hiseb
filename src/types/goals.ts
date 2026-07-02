export type GoalContribution = {
  uuid: string
  dateTime: string
  amountMinor: number
  currencyCode: string
  notes?: string
}

export type Goal = {
  uuid: string
  name: string
  targetAmountMinor: number
  currentAmountMinor: number
  currencyCode: string
  deadline: string | null
  status: 'active' | 'completed' | 'archived'
  contributions: GoalContribution[]
  createdAt: string
  updatedAt: string
}

export type GoalInput = Omit<Goal, 'uuid' | 'currentAmountMinor' | 'contributions' | 'createdAt' | 'updatedAt'>
