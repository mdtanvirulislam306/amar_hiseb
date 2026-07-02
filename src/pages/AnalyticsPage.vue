<template>
  <div class="space-y-4">
    <div>
      <div class="text-[13px] font-semibold text-slate-900">Analytics</div>
      <div class="text-[12px] text-slate-500">Deep insights from your transaction data</div>
    </div>

    <div class="grid grid-cols-12 gap-4">
      <div v-for="stat in stats" :key="stat.label" class="col-span-12 md:col-span-6 xl:col-span-3">
        <PfCard padding="md">
          <div class="text-[12px] font-medium text-slate-500">{{ stat.label }}</div>
          <div class="mt-2 text-[20px] font-semibold tracking-tight text-slate-900">{{ stat.value }}</div>
          <div class="mt-1 text-[11px] text-slate-500">{{ stat.hint }}</div>
        </PfCard>
      </div>
    </div>

    <div class="grid grid-cols-12 gap-4">
      <div class="col-span-12 xl:col-span-6">
        <PfCard padding="md">
          <div class="text-[13px] font-semibold text-slate-900">Income vs Expense</div>
          <div class="mt-3 rounded-2xl bg-white/60 p-2 ring-1 ring-black/5">
            <PfApexChart type="donut" :height="280" :options="donutOptions" :series="donutSeries" />
          </div>
        </PfCard>
      </div>
      <div class="col-span-12 xl:col-span-6">
        <PfCard padding="md">
          <div class="text-[13px] font-semibold text-slate-900">Cash flow (weekly)</div>
          <div class="mt-3 rounded-2xl bg-white/60 p-2 ring-1 ring-black/5">
            <PfApexChart type="bar" :height="280" :options="barOptions" :series="barSeries" />
          </div>
        </PfCard>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import dayjs from 'dayjs'
import { useTransactionsStore } from '../stores/transactions'
import { useAccountsStore } from '../stores/accounts'
import { formatMoney, savingsRate } from '../utils/money'
import PfCard from '../components/ui/PfCard.vue'
import PfApexChart from '../components/charts/PfApexChart.vue'

const txStore = useTransactionsStore()
const accStore = useAccountsStore()

onMounted(async () => {
  accStore.load()
  if (!txStore.items.length) await txStore.loadFirstPage()
})

const monthTx = computed(() => txStore.items.filter((t) => dayjs(t.dateTime).isSame(dayjs(), 'month')))
const income = computed(() => monthTx.value.filter((t) => t.amountMinor > 0).reduce((s, t) => s + t.amountMinor, 0))
const expense = computed(() => monthTx.value.filter((t) => t.amountMinor < 0).reduce((s, t) => s + Math.abs(t.amountMinor), 0))

const stats = computed(() => {
  const days = Math.max(1, dayjs().date())
  const weeks = Math.max(1, Math.ceil(days / 7))
  const catMap = new Map<string, number>()
  for (const t of monthTx.value) {
    if (t.amountMinor >= 0) continue
    const k = t.categoryName ?? 'Other'
    catMap.set(k, (catMap.get(k) ?? 0) + Math.abs(t.amountMinor))
  }
  const topCat = [...catMap.entries()].sort((a, b) => b[1] - a[1])[0]
  const largest = monthTx.value.reduce((m, t) => (Math.abs(t.amountMinor) > Math.abs(m?.amountMinor ?? 0) ? t : m), monthTx.value[0])

  return [
    { label: 'Avg daily spending', value: formatMoney(Math.round(expense.value / days), 'BDT', false), hint: 'This month' },
    { label: 'Avg weekly spending', value: formatMoney(Math.round(expense.value / weeks), 'BDT', false), hint: 'This month' },
    { label: 'Highest category', value: topCat?.[0] ?? '—', hint: topCat ? formatMoney(topCat[1], 'BDT', false) : '' },
    { label: 'Largest transaction', value: largest ? formatMoney(largest.amountMinor) : '—', hint: largest?.categoryName ?? '' },
    { label: 'Savings rate', value: `${savingsRate(income.value, expense.value)}%`, hint: 'This month' },
    { label: 'Total balance', value: formatMoney(accStore.totalBalanceMinor, 'BDT', false), hint: 'All accounts' },
    { label: 'Monthly income', value: formatMoney(income.value, 'BDT', false), hint: 'This month' },
    { label: 'Monthly expense', value: formatMoney(expense.value, 'BDT', false), hint: 'This month' },
  ]
})

const donutSeries = computed(() => [Math.round(income.value / 100), Math.round(expense.value / 100)])
const donutOptions = computed(() => ({
  labels: ['Income', 'Expense'],
  colors: ['rgba(88, 102, 255, 0.95)', 'rgba(120, 87, 255, 0.65)'],
  legend: { position: 'bottom' },
  dataLabels: { enabled: false },
}))

const barSeries = computed(() => {
  const weeks = Array.from({ length: 4 }).map((_, i) => {
    const start = dayjs().startOf('month').add(i * 7, 'day')
    const end = start.add(6, 'day')
    const net = monthTx.value
      .filter((t) => dayjs(t.dateTime).isAfter(start.subtract(1, 'day')) && dayjs(t.dateTime).isBefore(end.add(1, 'day')))
      .reduce((s, t) => s + t.amountMinor, 0)
    return Math.round(net / 100)
  })
  return [{ name: 'Net cash flow', data: weeks }]
})

const barOptions = computed(() => ({
  chart: { toolbar: { show: false } },
  xaxis: { categories: ['Week 1', 'Week 2', 'Week 3', 'Week 4'] },
  colors: ['rgba(88, 102, 255, 0.85)'],
  dataLabels: { enabled: false },
}))
</script>
