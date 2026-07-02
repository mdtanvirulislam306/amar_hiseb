import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { useDebounceFn, useLocalStorage } from '@vueuse/core'
import dayjs from 'dayjs'

import type { FilterPreset, Transaction, TransactionKind, TransactionQuery } from '../types/transactions'
import { uid } from '../utils/ids'
import { transactionsCreate, transactionsDelete, transactionsQuery } from '../services/transactions'
import * as localDb from '../db/localDb'
import { useToasts } from '../composables/useToasts'
import { useAccountsStore } from './accounts'

function defaultQuery(): TransactionQuery {
  return {
    datePreset: 'thisMonth',
    groups: [{ id: uid('grp'), op: 'and', rules: [] }],
    sort: 'newest',
    limit: 500,
    offset: 0,
  }
}

function inDateRange(dateTime: string, q: TransactionQuery) {
  const d = dayjs(dateTime)
  if (q.datePreset === 'custom' && q.dateFrom && q.dateTo) {
    return d.isAfter(dayjs(q.dateFrom).subtract(1, 'day')) && d.isBefore(dayjs(q.dateTo).add(1, 'day'))
  }
  const presets: Record<string, [dayjs.Dayjs, dayjs.Dayjs]> = {
    today: [dayjs().startOf('day'), dayjs().endOf('day')],
    yesterday: [dayjs().subtract(1, 'day').startOf('day'), dayjs().subtract(1, 'day').endOf('day')],
    thisWeek: [dayjs().startOf('week'), dayjs().endOf('day')],
    lastWeek: [dayjs().subtract(1, 'week').startOf('week'), dayjs().subtract(1, 'week').endOf('week')],
    thisMonth: [dayjs().startOf('month'), dayjs().endOf('day')],
    lastMonth: [dayjs().subtract(1, 'month').startOf('month'), dayjs().subtract(1, 'month').endOf('month')],
    thisYear: [dayjs().startOf('year'), dayjs().endOf('day')],
  }
  const range = presets[q.datePreset] ?? presets.thisMonth
  return d.isAfter(range[0].subtract(1, 'ms')) && d.isBefore(range[1].add(1, 'ms'))
}

function applyLocalFilters(all: Transaction[], q: TransactionQuery): Transaction[] {
  let rows = all.filter((t) => inDateRange(t.dateTime, q))

  for (const g of q.groups) {
    for (const r of g.rules) {
      if (r.field === 'keyword' && r.value) {
        const kw = String(r.value).toLowerCase()
        rows = rows.filter(
          (t) =>
            (t.notes?.toLowerCase().includes(kw) ?? false) ||
            (t.categoryName?.toLowerCase().includes(kw) ?? false) ||
            (t.accountName?.toLowerCase().includes(kw) ?? false),
        )
      }
      if (r.field === 'amount' && r.op === 'gt' && r.value) {
        const v = Number(r.value)
        rows = rows.filter((t) => Math.abs(t.amountMinor) > v)
      }
      if (r.field === 'amount' && r.op === 'lt' && r.value) {
        const v = Number(r.value)
        rows = rows.filter((t) => Math.abs(t.amountMinor) < v)
      }
      if (r.field === 'category' && r.value) {
        rows = rows.filter((t) => t.categoryUuid === r.value || t.categoryName === r.value)
      }
      if (r.field === 'account' && r.value) {
        rows = rows.filter((t) => t.accountUuid === r.value || t.accountName === r.value)
      }
    }
  }

  const sorted = [...rows]
  if (q.sort === 'oldest') sorted.sort((a, b) => a.dateTime.localeCompare(b.dateTime))
  else if (q.sort === 'highest') sorted.sort((a, b) => Math.abs(b.amountMinor) - Math.abs(a.amountMinor))
  else if (q.sort === 'lowest') sorted.sort((a, b) => Math.abs(a.amountMinor) - Math.abs(b.amountMinor))
  else sorted.sort((a, b) => b.dateTime.localeCompare(a.dateTime))

  return sorted.slice(q.offset, q.offset + q.limit)
}

export const useTransactionsStore = defineStore('transactions', () => {
  const { push } = useToasts()

  const query = ref<TransactionQuery>(defaultQuery())
  const items = ref<Transaction[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const hasMore = ref(true)

  const presets = useLocalStorage<FilterPreset[]>('pfms.txFilterPresets', [])

  const monthIncomeMinor = computed(() =>
    items.value.filter((t) => t.amountMinor > 0 && dayjs(t.dateTime).isSame(dayjs(), 'month')).reduce((s, t) => s + t.amountMinor, 0),
  )
  const monthExpenseMinor = computed(() =>
    items.value
      .filter((t) => t.amountMinor < 0 && dayjs(t.dateTime).isSame(dayjs(), 'month'))
      .reduce((s, t) => s + Math.abs(t.amountMinor), 0),
  )

  const queryPreviewText = computed(() => {
    const parts: string[] = []
    parts.push(query.value.datePreset === 'custom' ? 'Custom range' : query.value.datePreset)
    const ruleCount = query.value.groups.reduce((n, g) => n + g.rules.length, 0)
    if (ruleCount) parts.push(`${ruleCount} rule${ruleCount === 1 ? '' : 's'}`)
    return parts.join(' • ')
  })

  function setDatePreset(preset: TransactionQuery['datePreset']) {
    query.value.datePreset = preset
    if (preset !== 'custom') {
      query.value.dateFrom = undefined
      query.value.dateTo = undefined
    } else {
      query.value.dateFrom = dayjs().startOf('month').format('YYYY-MM-DD')
      query.value.dateTo = dayjs().format('YYYY-MM-DD')
    }
    void reloadDebounced()
  }

  async function loadFirstPage() {
    loading.value = true
    error.value = null
    query.value.offset = 0
    hasMore.value = true
    try {
      const rows = await safeQuery()
      items.value = rows
      hasMore.value = rows.length >= query.value.limit
    } catch (e) {
      error.value = String(e)
      items.value = []
      hasMore.value = false
    } finally {
      loading.value = false
    }
  }

  async function loadMore() {
    if (loading.value || !hasMore.value) return
    loading.value = true
    query.value.offset += query.value.limit
    try {
      const rows = await safeQuery()
      items.value = [...items.value, ...rows]
      hasMore.value = rows.length >= query.value.limit
    } catch (e) {
      error.value = String(e)
      hasMore.value = false
    } finally {
      loading.value = false
    }
  }

  const reloadDebounced = useDebounceFn(() => void loadFirstPage(), 120)

  watch(
    () => [query.value.sort, query.value.datePreset, query.value.groups],
    () => void reloadDebounced(),
    { deep: true },
  )

  async function safeQuery() {
    try {
      return await transactionsQuery(query.value)
    } catch {
      localDb.seedIfNeeded()
      return applyLocalFilters(localDb.listTransactions(), query.value)
    }
  }

  async function create(input: {
    kind: TransactionKind
    dateTime: string
    amountMinor: number
    currencyCode: string
    accountUuid: string
    accountToUuid?: string
    categoryUuid?: string
    notes?: string
  }) {
    try {
      await transactionsCreate({
        kind: input.kind,
        dateTime: input.dateTime,
        amountMinor: input.amountMinor,
        currencyCode: input.currencyCode,
        notes: input.notes,
      })
    } catch {
      localDb.createTransactionLocal(input)
      useAccountsStore().load()
    }
    push({ title: 'Transaction saved', tone: 'success', timeoutMs: 2200 })
    await loadFirstPage()
  }

  async function addQuick(kind: TransactionKind) {
    localDb.seedIfNeeded()
    const accounts = localDb.listAccounts()
    const acc = accounts[0]
    if (!acc) {
      push({ title: 'No account', message: 'Create an account first', tone: 'warning', timeoutMs: 2600 })
      return
    }
    const cats = localDb.listCategories()
    const cat = cats.find((c) => c.kind === (kind === 'income' ? 'income' : 'expense'))
    await create({
      kind,
      dateTime: dayjs().toISOString(),
      amountMinor: kind === 'expense' ? -50000 : kind === 'income' ? 500000 : -100000,
      currencyCode: acc.currencyCode,
      accountUuid: acc.uuid,
      categoryUuid: cat?.uuid,
      notes: 'Quick add',
    })
  }

  async function remove(uuid: string) {
    const idx = items.value.findIndex((t) => t.uuid === uuid)
    if (idx < 0) return
    const removed = items.value[idx]
    items.value.splice(idx, 1)

    push({
      title: 'Transaction deleted',
      message: 'Undo available',
      tone: 'neutral',
      timeoutMs: 4000,
      action: {
        label: 'Undo',
        run: () => {
          items.value.splice(idx, 0, removed)
          localDb.saveTransactions(items.value)
        },
      },
    })

    try {
      await transactionsDelete(uuid)
    } catch {
      localDb.deleteTransactionLocal(uuid)
      useAccountsStore().load()
    }
  }

  function savePreset(name: string) {
    const now = Date.now()
    presets.value = [
      {
        id: uid('preset'),
        name,
        query: {
          datePreset: query.value.datePreset,
          dateFrom: query.value.dateFrom,
          dateTo: query.value.dateTo,
          groups: query.value.groups,
          sort: query.value.sort,
        },
        createdAt: now,
        updatedAt: now,
      },
      ...presets.value,
    ]
    push({ title: 'Preset saved', message: name, tone: 'success', timeoutMs: 2200 })
  }

  function applyPreset(id: string) {
    const p = presets.value.find((x) => x.id === id)
    if (!p) return
    query.value = { ...query.value, ...p.query, limit: query.value.limit, offset: 0 }
    void loadFirstPage()
  }

  function byDate(date: string) {
    return items.value.filter((t) => dayjs(t.dateTime).format('YYYY-MM-DD') === date)
  }

  return {
    query,
    items,
    loading,
    error,
    hasMore,
    presets,
    queryPreviewText,
    monthIncomeMinor,
    monthExpenseMinor,
    setDatePreset,
    loadFirstPage,
    loadMore,
    reloadDebounced,
    create,
    addQuick,
    remove,
    savePreset,
    applyPreset,
    byDate,
  }
})
