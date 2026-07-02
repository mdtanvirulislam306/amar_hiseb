export type AccountKind = 'cash' | 'wallet' | 'bank' | 'credit_card' | 'mobile' | 'savings'

export type Account = {
  uuid: string
  name: string
  kind: AccountKind
  openingBalanceMinor: number
  currentBalanceMinor: number
  currencyCode: string
  color?: string
  icon?: string
  status: 'active' | 'archived'
  createdAt: string
  updatedAt: string
}

export type AccountInput = Omit<Account, 'uuid' | 'createdAt' | 'updatedAt' | 'currentBalanceMinor'> & {
  currentBalanceMinor?: number
}
