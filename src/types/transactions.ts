export type TransactionKind = 'income' | 'expense' | 'transfer'

export type Transaction = {
  uuid: string
  kind: TransactionKind
  dateTime: string
  amountMinor: number
  currencyCode: string
  accountUuid?: string
  accountToUuid?: string
  categoryUuid?: string
  accountName?: string
  categoryName?: string
  notes?: string
}

export type DatePreset =
  | 'today'
  | 'yesterday'
  | 'thisWeek'
  | 'lastWeek'
  | 'thisMonth'
  | 'lastMonth'
  | 'thisQuarter'
  | 'lastQuarter'
  | 'thisYear'
  | 'custom'

export type FilterRuleField = 'date' | 'amount' | 'category' | 'account' | 'tag' | 'paymentMethod' | 'keyword'
export type FilterRuleOp =
  | 'equals'
  | 'contains'
  | 'gt'
  | 'lt'
  | 'between'
  | 'in'

export type FilterRule = {
  id: string
  field: FilterRuleField
  op: FilterRuleOp
  value: unknown
}

export type FilterGroup = {
  id: string
  op: 'and' | 'or'
  rules: FilterRule[]
}

export type TransactionQuery = {
  datePreset: DatePreset
  dateFrom?: string
  dateTo?: string
  groups: FilterGroup[]
  sort: 'newest' | 'oldest' | 'highest' | 'lowest'
  limit: number
  offset: number
}

export type FilterPreset = {
  id: string
  name: string
  query: Omit<TransactionQuery, 'limit' | 'offset'>
  createdAt: number
  updatedAt: number
}

