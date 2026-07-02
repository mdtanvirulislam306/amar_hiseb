import type { Transaction, TransactionQuery } from '../types/transactions'
import { tauriInvoke } from './tauri'

export async function transactionsQuery(query: TransactionQuery): Promise<Transaction[]> {
  return await tauriInvoke<Transaction[]>('transactions_query', { query })
}

export type TransactionCreateInput = {
  kind: Transaction['kind']
  dateTime: string
  amountMinor: number
  currencyCode: string
  notes?: string
}

export async function transactionsCreate(input: TransactionCreateInput): Promise<{ uuid: string }> {
  return await tauriInvoke<{ uuid: string }>('transactions_create', { input })
}

export async function transactionsDelete(uuid: string): Promise<void> {
  await tauriInvoke<void>('transactions_delete', { uuid })
}

