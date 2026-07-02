<template>
  <div class="space-y-5">
    <div class="grid grid-cols-12 gap-4">
      <div v-for="kpi in kpis" :key="kpi.label" class="col-span-12 md:col-span-6 xl:col-span-3">
        <PfCard padding="md">
          <div class="text-[12px] font-medium text-slate-500">{{ kpi.label }}</div>
          <div class="mt-2 text-[22px] font-semibold tracking-tight text-slate-900">{{ kpi.value }}</div>
          <div class="mt-1 text-[12px] text-slate-500">{{ kpi.hint }}</div>
        </PfCard>
      </div>
    </div>

    <div class="grid grid-cols-12 gap-4">
      <div class="col-span-12 xl:col-span-7">
        <PfCard padding="md">
          <div class="flex items-center justify-between">
            <div class="text-[13px] font-semibold text-slate-900">Monthly trend</div>
            <div class="text-[12px] text-slate-500">Income vs Expense</div>
          </div>
          <div class="mt-3 rounded-2xl bg-white/60 p-2 ring-1 ring-black/5">
            <PfApexChart type="area" :height="260" :options="areaOptions" :series="areaSeries" />
          </div>
        </PfCard>
      </div>

      <div class="col-span-12 xl:col-span-5">
        <PfCard padding="md">
          <div class="flex items-center justify-between">
            <div class="text-[13px] font-semibold text-slate-900">Top spending categories</div>
            <div class="text-[12px] text-slate-500">This month</div>
          </div>
          <div class="mt-4 space-y-3">
            <div v-for="row in topCategories" :key="row.label" class="flex items-center gap-3">
              <div class="h-2 w-2 rounded-full" :style="{ background: row.color }" />
              <div class="min-w-0 flex-1">
                <div class="truncate text-[13px] font-medium text-slate-800">{{ row.label }}</div>
              </div>
              <div class="text-[13px] font-semibold text-slate-900">{{ row.value }}</div>
            </div>
          </div>
        </PfCard>
      </div>
    </div>

    <div class="grid grid-cols-12 gap-4">
      <div class="col-span-12 xl:col-span-6">
        <PfCard padding="md">
          <div class="flex items-center justify-between">
            <div class="text-[13px] font-semibold text-slate-900">Recent transactions</div>
            <div class="text-[12px] text-slate-500">Preview</div>
          </div>
          <div class="mt-4 space-y-2">
            <div
              v-for="tx in recent"
              :key="tx.uuid"
              class="flex items-center gap-3 rounded-2xl bg-white/70 px-3 py-2 ring-1 ring-black/5"
            >
              <div class="size-10 rounded-2xl bg-slate-100 ring-1 ring-black/5" />
              <div class="min-w-0 flex-1">
                <div class="truncate text-[13px] font-medium text-slate-900">{{ tx.categoryName ?? tx.kind }}</div>
                <div class="truncate text-[12px] text-slate-500">{{ tx.accountName ?? '—' }} • {{ formatDate(tx.dateTime) }}</div>
              </div>
              <div class="text-right">
                <div class="text-[13px] font-semibold" :class="tx.amountMinor < 0 ? 'text-slate-900' : 'text-indigo-700'">
                  {{ formatMoney(tx.amountMinor, tx.currencyCode) }}
                </div>
                <div class="text-[11px] text-slate-500">{{ tx.notes ?? '' }}</div>
              </div>
            </div>
          </div>
        </PfCard>
      </div>

      <div class="col-span-12 xl:col-span-6">
        <PfCard padding="md">
          <div class="flex items-center justify-between">
            <div class="text-[13px] font-semibold text-slate-900">Budget progress</div>
            <div class="text-[12px] text-slate-500">Preview</div>
          </div>
          <div class="mt-4 space-y-3">
            <div v-for="b in budgetList" :key="b.uuid">
              <div class="flex items-center justify-between text-[12px]">
                <div class="font-medium text-slate-700">{{ b.name }}</div>
                <div class="text-slate-500">{{ formatMoney(b.spentMinor, 'BDT', false) }} / {{ formatMoney(b.amountMinor, 'BDT', false) }}</div>
              </div>
              <div class="mt-2 h-2 rounded-full bg-black/5">
                <div
                  class="h-2 rounded-full transition-all duration-500"
                  :class="b.overBudget ? 'bg-rose-500' : 'bg-indigo-600/80'"
                  :style="{ width: `${b.pct}%` }"
                />
              </div>
            </div>
            <div v-if="!budgetList.length" class="text-[12px] text-slate-500">No budgets yet — create one in Budgets.</div>
          </div>
        </PfCard>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import dayjs from 'dayjs'

import PfCard from '../components/ui/PfCard.vue'
import PfApexChart from '../components/charts/PfApexChart.vue'
import { useTransactionsStore } from '../stores/transactions'
import { useAccountsStore } from '../stores/accounts'
import { useBudgetsStore } from '../stores/budgets'
import { formatMoney, savingsRate } from '../utils/money'

const tx = useTransactionsStore()
const accounts = useAccountsStore()
const budgets = useBudgetsStore()

onMounted(async () => {
  accounts.load()
  budgets.load()
  if (!tx.items.length) await tx.loadFirstPage()
})

const recent = computed(() => tx.items.slice(0, 6))

const topCategories = computed(() => {
  const map = new Map<string, number>()
  for (const t of tx.items) {
    if (t.amountMinor >= 0) continue
    const key = t.categoryName ?? 'Uncategorized'
    map.set(key, (map.get(key) ?? 0) + Math.abs(t.amountMinor))
  }
  const sorted = [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6)
  const colors = [
    'rgba(88, 102, 255, 0.9)',
    'rgba(120, 87, 255, 0.85)',
    'rgba(18, 22, 30, 0.45)',
    'rgba(16, 185, 129, 0.8)',
    'rgba(245, 158, 11, 0.8)',
    'rgba(244, 63, 94, 0.75)',
  ]
  return sorted.map(([label, minor], i) => ({
    label,
    value: formatMoney(minor, 'BDT', false),
    color: colors[i % colors.length],
  }))
})

const kpis = computed(() => {
  const monthTx = tx.items.filter((t) => dayjs(t.dateTime).isSame(dayjs(), 'month'))
  const income = monthTx.filter((t) => t.amountMinor > 0).reduce((s, t) => s + t.amountMinor, 0)
  const expenseAbs = monthTx.filter((t) => t.amountMinor < 0).reduce((s, t) => s + Math.abs(t.amountMinor), 0)

  return [
    { label: 'Current balance', value: formatMoney(accounts.totalBalanceMinor, 'BDT', false), hint: 'Across all accounts' },
    { label: 'Monthly income', value: formatMoney(income, 'BDT', false), hint: 'This month' },
    { label: 'Monthly expense', value: formatMoney(expenseAbs, 'BDT', false), hint: 'This month' },
    { label: 'Savings rate', value: `${savingsRate(income, expenseAbs)}%`, hint: 'Income vs expense' },
  ]
})


const areaSeries = computed(() => {
  const days = Array.from({ length: 30 }).map((_, i) => dayjs().subtract(29 - i, 'day'))
  const byDay = new Map<string, { income: number; expense: number }>()
  for (const d of days) byDay.set(d.format('YYYY-MM-DD'), { income: 0, expense: 0 })
  for (const t of tx.items) {
    const k = dayjs(t.dateTime).format('YYYY-MM-DD')
    const slot = byDay.get(k)
    if (!slot) continue
    if (t.amountMinor >= 0) slot.income += t.amountMinor
    else slot.expense += Math.abs(t.amountMinor)
  }
  const income = days.map((d) => Math.round((byDay.get(d.format('YYYY-MM-DD'))?.income ?? 0) / 100))
  const expense = days.map((d) => Math.round((byDay.get(d.format('YYYY-MM-DD'))?.expense ?? 0) / 100))
  return [
    { name: 'Income', data: income },
    { name: 'Expense', data: expense },
  ]
})

const areaOptions = computed(() => {
  const labels = Array.from({ length: 30 }).map((_, i) => dayjs().subtract(29 - i, 'day').format('MMM D'))
  return {
    chart: { toolbar: { show: false }, zoom: { enabled: false } },
    stroke: { width: 2, curve: 'smooth' },
    dataLabels: { enabled: false },
    grid: { borderColor: 'rgba(0,0,0,0.06)' },
    xaxis: { categories: labels, labels: { style: { colors: '#94a3b8' } } },
    yaxis: { labels: { style: { colors: '#94a3b8' } } },
    colors: ['rgba(88, 102, 255, 0.95)', 'rgba(120, 87, 255, 0.65)'],
    fill: { type: 'gradient', gradient: { shadeIntensity: 0.2, opacityFrom: 0.35, opacityTo: 0.05 } },
    tooltip: { theme: 'light' },
    legend: { position: 'top', horizontalAlign: 'right', labels: { colors: '#64748b' } },
  }
})

const budgetList = computed(() => budgets.withProgress.slice(0, 4))

function formatDate(iso: string) {
  return dayjs(iso).format('ddd, MMM D • HH:mm')
}
</script>
