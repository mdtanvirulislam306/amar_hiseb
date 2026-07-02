export type CategoryKind = 'income' | 'expense' | 'transfer'

export type Category = {
  uuid: string
  parentUuid: string | null
  name: string
  kind: CategoryKind
  color?: string
  icon?: string
  createdAt: string
  updatedAt: string
}

export type CategoryInput = Omit<Category, 'uuid' | 'createdAt' | 'updatedAt'>
