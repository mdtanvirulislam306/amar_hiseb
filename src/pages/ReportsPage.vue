<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-2">
      <div class="min-w-0 flex-1">
        <div class="text-[13px] font-semibold text-slate-900">Reports</div>
        <div class="text-[12px] text-slate-500">{{ periodLabel }} report</div>
      </div>
      <select v-model="period" class="rounded-2xl bg-white/70 px-3 py-2 text-[12px] ring-1 ring-black/5">
        <option value="daily">Daily</option>
        <option value="weekly">Weekly</option>
        <option value="monthly">Monthly</option>
        <option value="yearly">Yearly</option>
      </select>
      <select v-model="chartType" class="rounded-2xl bg-white/70 px-3 py-2 text-[12px] ring-1 ring-black/5">
        <option value="area">Area</option>
        <option value="bar">Bar</option>
        <option value="donut">Donut</option>
        <option value="line">Line</option>
      </select>
      <PfButton variant="secondary" @click="exportCsv">Export CSV</PfButton>
    </div>

    <div class="grid grid-cols-12 gap-4">
      <div class="col-span-12 xl:col-span-8">
        <PfCard padding="md">
          <div class="text-[13px] font-semibold text-slate-900">Report canvas</div>
          <div class="mt-3 rounded-2xl bg-white/60 p-2 ring-1 ring-black/5">
            <PfApexChart :type="chartType === 'donut' ? 'donut' : chartType" :height="360" :options="chartOptions" :series="chartSeries" />
          </div>
        </PfCard>
      </div>
      <div class="col-span-12 xl:col-span-4">
        <PfCard padding="md">
          <div class="text-[12px] font-medium text-slate-500">Summary</div>
          <div class="mt-3 space-y-2">
            <div class="flex justify-between rounded-2xl bg-white/70 px-3 py-2 text-[12px] ring-1 ring-black/5">
              <span class="text-slate-500">Income</span>
              <span class="font-semibold text-indigo-700">{{ formatMoney(summary.income) }}</span>
            </div>
            <div class="flex justify-between rounded-2xl bg-white/70 px-3 py-2 text-[12px] ring-1 ring-black/5">
              <span class="text-slate-500">Expense</span>
              <span class="font-semibold text-slate-900">{{ formatMoney(-summary.expense) }}</span>
            </div>
            <div class="flex justify-between rounded-2xl bg-white/70 px-3 py-2 text-[12px] ring-1 ring-black/5">
              <span class="text-slate-500">Net</span>
              <span class="font-semibold">{{ formatMoney(summary.net) }}</span>
            </div>
            <div class="flex justify-between rounded-2xl bg-white/70 px-3 py-2 text-[12px] ring-1 ring-black/5">
              <span class="text-slate-500">Transactions</span>
              <span class="font-semibold">{{ filteredTx.length }}</span>
            </div>
          </div>
        </PfCard>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import dayjs from 'dayjs'
import { useTransactionsStore } from '../stores/transactions'
import { formatMoney } from '../utils/money'
import PfButton from '../components/ui/PfButton.vue'
import PfCard from '../components/ui/PfCard.vue'
import PfApexChart from '../components/charts/PfApexChart.vue'

const txStore = useTransactionsStore()
const period = ref<'daily' | 'weekly' | 'monthly' | 'yearly'>('monthly')
const chartType = ref<'area' | 'bar' | 'donut' | 'line'>('area')

onMounted(async () => {
  if (!txStore.items.length) await txStore.loadFirstPage()
})

const periodLabel = computed(() => period.value.charAt(0).toUpperCase() + period.value.slice(1))

const filteredTx = computed(() => {
  const now = dayjs()
  return txStore.items.filter((t) => {
    const d = dayjs(t.dateTime)
    if (period.value === 'daily') return d.isSame(now, 'day')
    if (period.value === 'weekly') return d.isSame(now, 'week')
    if (period.value === 'yearly') return d.isSame(now, 'year')
    return d.isSame(now, 'month')
  })
})

const summary = computed(() => {
  const income = filteredTx.value.filter((t) => t.amountMinor > 0).reduce((s, t) => s + t.amountMinor, 0)
  const expense = filteredTx.value.filter((t) => t.amountMinor < 0).reduce((s, t) => s + Math.abs(t.amountMinor), 0)
  return { income, expense, net: income - expense }
})

const chartSeries = computed(() => {
  if (chartType.value === 'donut') {
    return [Math.round(summary.value.income / 100), Math.round(summary.value.expense / 100)]
  }
  const buckets = new Map<string, { income: number; expense: number }>()
  for (const t of filteredTx.value) {
    const key =
      period.value === 'daily'
        ? dayjs(t.dateTime).format('HH:00')
        : period.value === 'weekly'
          ? dayjs(t.dateTime).format('ddd')
          : period.value === 'yearly'
            ? dayjs(t.dateTime).format('MMM')
            : dayjs(t.dateTime).format('D')
    const slot = buckets.get(key) ?? { income: 0, expense: 0 }
    if (t.amountMinor >= 0) slot.income += t.amountMinor
    else slot.expense += Math.abs(t.amountMinor)
    buckets.set(key, slot)
  }
  const keys = [...buckets.keys()]
  return [
    { name: 'Income', data: keys.map((k) => Math.round((buckets.get(k)?.income ?? 0) / 100)) },
    { name: 'Expense', data: keys.map((k) => Math.round((buckets.get(k)?.expense ?? 0) / 100)) },
  ]
})

const chartOptions = computed(() => {
  if (chartType.value === 'donut') {
    return { labels: ['Income', 'Expense'], legend: { position: 'bottom' }, dataLabels: { enabled: false } }
  }
  const series = chartSeries.value as { name: string; data: number[] }[]
  return {
    chart: { toolbar: { show: false } },
    stroke: { curve: 'smooth', width: 2 },
    dataLabels: { enabled: false },
    colors: ['rgba(88, 102, 255, 0.95)', 'rgba(120, 87, 255, 0.65)'],
    xaxis: { categories: series[0]?.data.map((_, i) => String(i + 1)) ?? [] },
  }
})

function exportCsv() {
  const rows = [['Date', 'Kind', 'Category', 'Account', 'Amount', 'Notes']]
  for (const t of filteredTx.value) {
    rows.push([
      t.dateTime,
      t.kind,
      t.categoryName ?? '',
      t.accountName ?? '',
      String(t.amountMinor / 100),
      t.notes ?? '',
    ])
  }
  const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `report-${period.value}-${dayjs().format('YYYY-MM-DD')}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
</script>
