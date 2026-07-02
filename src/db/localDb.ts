import dayjs from 'dayjs'
import type { Account, AccountInput } from '../types/accounts'
import type { Budget, BudgetInput } from '../types/budgets'
import type { Category, CategoryInput } from '../types/categories'
import type { Goal, GoalContribution, GoalInput } from '../types/goals'
import type { Transaction, TransactionKind } from '../types/transactions'
import { uid } from '../utils/ids'

const KEYS = {
  accounts: 'pfms.db.accounts',
  categories: 'pfms.db.categories',
  transactions: 'pfms.db.transactions',
  budgets: 'pfms.db.budgets',
  goals: 'pfms.db.goals',
  settings: 'pfms.db.settings',
  seeded: 'pfms.db.seeded',
} as const

export type AppSettings = {
  currencyCode: string
  currencySymbol: string
  language: string
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function write<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value))
}

function now() {
  return new Date().toISOString()
}

export function seedIfNeeded() {
  if (localStorage.getItem(KEYS.seeded)) return

  const walletUuid = uid('acc')
  const bankUuid = uid('acc')
  const foodUuid = uid('cat')
  const transportUuid = uid('cat')
  const salaryUuid = uid('cat')

  const accounts: Account[] = [
    {
      uuid: walletUuid,
      name: 'Wallet',
      kind: 'wallet',
      openingBalanceMinor: 500000,
      currentBalanceMinor: 500000,
      currencyCode: 'BDT',
      color: '#5866ff',
      icon: 'wallet',
      status: 'active',
      createdAt: now(),
      updatedAt: now(),
    },
    {
      uuid: bankUuid,
      name: 'Bank',
      kind: 'bank',
      openingBalanceMinor: 2500000,
      currentBalanceMinor: 2500000,
      currencyCode: 'BDT',
      color: '#7857ff',
      icon: 'landmark',
      status: 'active',
      createdAt: now(),
      updatedAt: now(),
    },
  ]

  const categories: Category[] = [
    { uuid: foodUuid, parentUuid: null, name: 'Food', kind: 'expense', color: '#5866ff', createdAt: now(), updatedAt: now() },
    { uuid: transportUuid, parentUuid: null, name: 'Transport', kind: 'expense', color: '#7857ff', createdAt: now(), updatedAt: now() },
    { uuid: salaryUuid, parentUuid: null, name: 'Salary', kind: 'income', color: '#10b981', createdAt: now(), updatedAt: now() },
  ]

  const transactions: Transaction[] = [
    {
      uuid: uid('tx'),
      kind: 'income',
      dateTime: dayjs().subtract(2, 'day').toISOString(),
      amountMinor: 12000000,
      currencyCode: 'BDT',
      accountUuid: bankUuid,
      categoryUuid: salaryUuid,
      accountName: 'Bank',
      categoryName: 'Salary',
      notes: 'Monthly salary',
    },
    {
      uuid: uid('tx'),
      kind: 'expense',
      dateTime: dayjs().subtract(1, 'day').toISOString(),
      amountMinor: -35000,
      currencyCode: 'BDT',
      accountUuid: walletUuid,
      categoryUuid: foodUuid,
      accountName: 'Wallet',
      categoryName: 'Food',
      notes: 'Lunch',
    },
    {
      uuid: uid('tx'),
      kind: 'expense',
      dateTime: dayjs().toISOString(),
      amountMinor: -15000,
      currencyCode: 'BDT',
      accountUuid: walletUuid,
      categoryUuid: transportUuid,
      accountName: 'Wallet',
      categoryName: 'Transport',
      notes: 'Uber ride',
    },
  ]

  const budgets: Budget[] = [
    {
      uuid: uid('bud'),
      name: 'Food budget',
      period: 'monthly',
      amountMinor: 2000000,
      currencyCode: 'BDT',
      categoryUuid: foodUuid,
      status: 'active',
      createdAt: now(),
      updatedAt: now(),
    },
    {
      uuid: uid('bud'),
      name: 'Transport budget',
      period: 'monthly',
      amountMinor: 800000,
      currencyCode: 'BDT',
      categoryUuid: transportUuid,
      status: 'active',
      createdAt: now(),
      updatedAt: now(),
    },
  ]

  const goals: Goal[] = [
    {
      uuid: uid('goal'),
      name: 'Emergency fund',
      targetAmountMinor: 50000000,
      currentAmountMinor: 12500000,
      currencyCode: 'BDT',
      deadline: dayjs().add(6, 'month').format('YYYY-MM-DD'),
      status: 'active',
      contributions: [
        { uuid: uid('gc'), dateTime: dayjs().subtract(5, 'day').toISOString(), amountMinor: 12500000, currencyCode: 'BDT', notes: 'Initial' },
      ],
      createdAt: now(),
      updatedAt: now(),
    },
  ]

  const settings: AppSettings = { currencyCode: 'BDT', currencySymbol: '৳', language: 'en' }

  write(KEYS.accounts, accounts)
  write(KEYS.categories, categories)
  write(KEYS.transactions, transactions)
  write(KEYS.budgets, budgets)
  write(KEYS.goals, goals)
  write(KEYS.settings, settings)
  localStorage.setItem(KEYS.seeded, '1')
}

// Accounts
export function listAccounts(): Account[] {
  seedIfNeeded()
  return read<Account[]>(KEYS.accounts, []).filter((a) => a.status !== 'archived')
}

export function createAccount(input: AccountInput): Account {
  seedIfNeeded()
  const accounts = read<Account[]>(KEYS.accounts, [])
  const acc: Account = {
    ...input,
    uuid: uid('acc'),
    currentBalanceMinor: input.currentBalanceMinor ?? input.openingBalanceMinor,
    createdAt: now(),
    updatedAt: now(),
  }
  accounts.push(acc)
  write(KEYS.accounts, accounts)
  return acc
}

export function updateAccount(uuid: string, patch: Partial<AccountInput>): Account | null {
  const accounts = read<Account[]>(KEYS.accounts, [])
  const idx = accounts.findIndex((a) => a.uuid === uuid)
  if (idx < 0) return null
  accounts[idx] = { ...accounts[idx], ...patch, updatedAt: now() }
  write(KEYS.accounts, accounts)
  return accounts[idx]
}

export function archiveAccount(uuid: string) {
  return updateAccount(uuid, { status: 'archived' })
}

// Categories
export function listCategories(): Category[] {
  seedIfNeeded()
  return read<Category[]>(KEYS.categories, [])
}

export function createCategory(input: CategoryInput): Category {
  seedIfNeeded()
  const categories = read<Category[]>(KEYS.categories, [])
  const cat: Category = { ...input, uuid: uid('cat'), createdAt: now(), updatedAt: now() }
  categories.push(cat)
  write(KEYS.categories, categories)
  return cat
}

export function updateCategory(uuid: string, patch: Partial<CategoryInput>): Category | null {
  const categories = read<Category[]>(KEYS.categories, [])
  const idx = categories.findIndex((c) => c.uuid === uuid)
  if (idx < 0) return null
  categories[idx] = { ...categories[idx], ...patch, updatedAt: now() }
  write(KEYS.categories, categories)
  return categories[idx]
}

export function deleteCategory(uuid: string) {
  const categories = read<Category[]>(KEYS.categories, []).filter((c) => c.uuid !== uuid && c.parentUuid !== uuid)
  write(KEYS.categories, categories)
}

// Transactions
export function listTransactions(): Transaction[] {
  seedIfNeeded()
  return read<Transaction[]>(KEYS.transactions, [])
}

export function saveTransactions(txs: Transaction[]) {
  write(KEYS.transactions, txs)
}

export function createTransactionLocal(input: {
  kind: TransactionKind
  dateTime: string
  amountMinor: number
  currencyCode: string
  accountUuid: string
  accountToUuid?: string
  categoryUuid?: string
  notes?: string
}): Transaction {
  seedIfNeeded()
  const txs = listTransactions()
  const accounts = listAccounts()
  const categories = listCategories()
  const acc = accounts.find((a) => a.uuid === input.accountUuid)
  const cat = categories.find((c) => c.uuid === input.categoryUuid)
  const tx: Transaction = {
    uuid: uid('tx'),
    kind: input.kind,
    dateTime: input.dateTime,
    amountMinor: input.amountMinor,
    currencyCode: input.currencyCode,
    accountUuid: input.accountUuid,
    accountToUuid: input.accountToUuid,
    categoryUuid: input.categoryUuid,
    accountName: acc?.name,
    categoryName: cat?.name,
    notes: input.notes,
  }
  txs.unshift(tx)
  write(KEYS.transactions, txs)
  adjustAccountBalance(input.accountUuid, input.amountMinor)
  if (input.kind === 'transfer' && input.accountToUuid) {
    adjustAccountBalance(input.accountToUuid, Math.abs(input.amountMinor))
  }
  return tx
}

export function deleteTransactionLocal(uuid: string): Transaction | null {
  const txs = listTransactions()
  const idx = txs.findIndex((t) => t.uuid === uuid)
  if (idx < 0) return null
  const removed = txs[idx]
  txs.splice(idx, 1)
  write(KEYS.transactions, txs)
  if (removed.accountUuid) adjustAccountBalance(removed.accountUuid, -removed.amountMinor)
  return removed
}

function adjustAccountBalance(accountUuid: string, deltaMinor: number) {
  const accounts = read<Account[]>(KEYS.accounts, [])
  const idx = accounts.findIndex((a) => a.uuid === accountUuid)
  if (idx < 0) return
  accounts[idx].currentBalanceMinor += deltaMinor
  accounts[idx].updatedAt = now()
  write(KEYS.accounts, accounts)
}

// Budgets
export function listBudgets(): Budget[] {
  seedIfNeeded()
  return read<Budget[]>(KEYS.budgets, []).filter((b) => b.status === 'active')
}

export function createBudget(input: BudgetInput): Budget {
  seedIfNeeded()
  const budgets = read<Budget[]>(KEYS.budgets, [])
  const b: Budget = { ...input, uuid: uid('bud'), createdAt: now(), updatedAt: now() }
  budgets.push(b)
  write(KEYS.budgets, budgets)
  return b
}

export function updateBudget(uuid: string, patch: Partial<BudgetInput>): Budget | null {
  const budgets = read<Budget[]>(KEYS.budgets, [])
  const idx = budgets.findIndex((b) => b.uuid === uuid)
  if (idx < 0) return null
  budgets[idx] = { ...budgets[idx], ...patch, updatedAt: now() }
  write(KEYS.budgets, budgets)
  return budgets[idx]
}

export function archiveBudget(uuid: string) {
  return updateBudget(uuid, { status: 'archived' })
}

// Goals
export function listGoals(): Goal[] {
  seedIfNeeded()
  return read<Goal[]>(KEYS.goals, []).filter((g) => g.status !== 'archived')
}

export function createGoal(input: GoalInput): Goal {
  seedIfNeeded()
  const goals = read<Goal[]>(KEYS.goals, [])
  const g: Goal = {
    ...input,
    uuid: uid('goal'),
    currentAmountMinor: 0,
    contributions: [],
    createdAt: now(),
    updatedAt: now(),
  }
  goals.push(g)
  write(KEYS.goals, goals)
  return g
}

export function addGoalContribution(goalUuid: string, amountMinor: number, notes?: string): Goal | null {
  const goals = read<Goal[]>(KEYS.goals, [])
  const idx = goals.findIndex((g) => g.uuid === goalUuid)
  if (idx < 0) return null
  const contrib: GoalContribution = {
    uuid: uid('gc'),
    dateTime: now(),
    amountMinor,
    currencyCode: goals[idx].currencyCode,
    notes,
  }
  goals[idx].contributions.unshift(contrib)
  goals[idx].currentAmountMinor += amountMinor
  goals[idx].updatedAt = now()
  if (goals[idx].currentAmountMinor >= goals[idx].targetAmountMinor) goals[idx].status = 'completed'
  write(KEYS.goals, goals)
  return goals[idx]
}

export function archiveGoal(uuid: string) {
  const goals = read<Goal[]>(KEYS.goals, [])
  const idx = goals.findIndex((g) => g.uuid === uuid)
  if (idx < 0) return null
  goals[idx].status = 'archived'
  goals[idx].updatedAt = now()
  write(KEYS.goals, goals)
  return goals[idx]
}

// Settings
export function getSettings(): AppSettings {
  seedIfNeeded()
  return read<AppSettings>(KEYS.settings, { currencyCode: 'BDT', currencySymbol: '৳', language: 'en' })
}

export function saveSettings(patch: Partial<AppSettings>): AppSettings {
  const s = { ...getSettings(), ...patch }
  write(KEYS.settings, s)
  return s
}

export function exportAllData() {
  seedIfNeeded()
  return {
    accounts: listAccounts(),
    categories: listCategories(),
    transactions: listTransactions(),
    budgets: listBudgets(),
    goals: listGoals(),
    settings: getSettings(),
    exportedAt: now(),
  }
}

export function importAllData(data: ReturnType<typeof exportAllData>) {
  if (data.accounts) write(KEYS.accounts, data.accounts)
  if (data.categories) write(KEYS.categories, data.categories)
  if (data.transactions) write(KEYS.transactions, data.transactions)
  if (data.budgets) write(KEYS.budgets, data.budgets)
  if (data.goals) write(KEYS.goals, data.goals)
  if (data.settings) write(KEYS.settings, data.settings)
}
