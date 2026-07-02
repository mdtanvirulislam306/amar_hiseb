<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-2">
      <div class="min-w-0 flex-1">
        <div class="text-[13px] font-semibold text-slate-900">Calendar</div>
        <div class="text-[12px] text-slate-500">{{ monthLabel }} • click a day for transactions</div>
      </div>
      <PfButton variant="secondary" @click="prevMonth">←</PfButton>
      <PfButton variant="secondary" @click="today">Today</PfButton>
      <PfButton variant="secondary" @click="nextMonth">→</PfButton>
    </div>

    <PfCard padding="md">
      <div class="grid grid-cols-7 gap-2">
        <div v-for="d in weekdays" :key="d" class="text-center text-[11px] font-medium text-slate-400">{{ d }}</div>
        <button
          v-for="cell in calendarCells"
          :key="cell.key"
          type="button"
          class="aspect-square rounded-2xl p-1 text-[12px] ring-1 transition"
          :class="cellClass(cell)"
          :style="heatStyle(cell)"
          @click="selectDay(cell)"
        >
          <span v-if="cell.day">{{ cell.day }}</span>
        </button>
      </div>
    </PfCard>

    <PfCard v-if="selectedDate" padding="md">
      <div class="text-[13px] font-semibold text-slate-900">{{ selectedDate }} transactions</div>
      <div v-if="!dayTransactions.length" class="mt-3 text-[12px] text-slate-500">No transactions this day</div>
      <div v-else class="mt-3 space-y-2">
        <div
          v-for="tx in dayTransactions"
          :key="tx.uuid"
          class="flex items-center justify-between rounded-2xl bg-white/70 px-3 py-2 ring-1 ring-black/5"
        >
          <div>
            <div class="text-[13px] font-medium text-slate-900">{{ tx.categoryName ?? tx.kind }}</div>
            <div class="text-[11px] text-slate-500">{{ tx.accountName }}</div>
          </div>
          <div class="text-[13px] font-semibold" :class="tx.amountMinor < 0 ? 'text-slate-900' : 'text-indigo-700'">
            {{ formatMoney(tx.amountMinor) }}
          </div>
        </div>
      </div>
    </PfCard>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import dayjs from 'dayjs'
import { useTransactionsStore } from '../stores/transactions'
import { formatMoney } from '../utils/money'
import PfButton from '../components/ui/PfButton.vue'
import PfCard from '../components/ui/PfCard.vue'

const txStore = useTransactionsStore()
const cursor = ref(dayjs())
const selectedDate = ref<string | null>(null)
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

type Cell = { key: string; day: number | null; date: string | null; spendMinor: number }

onMounted(async () => {
  if (!txStore.items.length) await txStore.loadFirstPage()
  selectedDate.value = dayjs().format('YYYY-MM-DD')
})

const monthLabel = computed(() => cursor.value.format('MMMM YYYY'))

const spendByDate = computed(() => {
  const map = new Map<string, number>()
  for (const t of txStore.items) {
    if (t.amountMinor >= 0) continue
    const d = dayjs(t.dateTime).format('YYYY-MM-DD')
    map.set(d, (map.get(d) ?? 0) + Math.abs(t.amountMinor))
  }
  return map
})

const maxSpend = computed(() => Math.max(1, ...spendByDate.value.values()))

const calendarCells = computed((): Cell[] => {
  const start = cursor.value.startOf('month')
  const daysInMonth = cursor.value.daysInMonth()
  const offset = (start.day() + 6) % 7
  const cells: Cell[] = []

  for (let i = 0; i < offset; i++) cells.push({ key: `e${i}`, day: null, date: null, spendMinor: 0 })
  for (let d = 1; d <= daysInMonth; d++) {
    const date = cursor.value.date(d).format('YYYY-MM-DD')
    cells.push({ key: date, day: d, date, spendMinor: spendByDate.value.get(date) ?? 0 })
  }
  while (cells.length % 7 !== 0) cells.push({ key: `t${cells.length}`, day: null, date: null, spendMinor: 0 })
  return cells
})

const dayTransactions = computed(() => (selectedDate.value ? txStore.byDate(selectedDate.value) : []))

function cellClass(cell: Cell) {
  if (!cell.day) return 'invisible'
  if (cell.date === selectedDate.value) return 'bg-white/90 ring-indigo-400/50 text-slate-900'
  return 'bg-white/50 ring-black/5 text-slate-700 hover:bg-white/80'
}

function heatStyle(cell: Cell) {
  if (!cell.day || !cell.spendMinor) return {}
  const intensity = cell.spendMinor / maxSpend.value
  return { background: `rgba(88, 102, 255, ${0.08 + intensity * 0.35})` }
}

function selectDay(cell: Cell) {
  if (cell.date) selectedDate.value = cell.date
}

function prevMonth() {
  cursor.value = cursor.value.subtract(1, 'month')
}

function nextMonth() {
  cursor.value = cursor.value.add(1, 'month')
}

function today() {
  cursor.value = dayjs()
  selectedDate.value = dayjs().format('YYYY-MM-DD')
}
</script>
