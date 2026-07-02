<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-2">
      <div class="min-w-0 flex-1">
        <div class="text-[13px] font-semibold text-slate-900">Budgets</div>
        <div class="text-[12px] text-slate-500">Monthly & weekly limits with live progress</div>
      </div>
      <PfButton variant="primary" @click="openCreate">Add budget</PfButton>
    </div>

    <div class="grid grid-cols-12 gap-4">
      <div v-for="b in store.withProgress" :key="b.uuid" class="col-span-12 md:col-span-6">
        <PfCard padding="md" :class="b.overBudget ? 'ring-rose-300/60' : ''">
          <div class="flex items-start justify-between gap-3">
            <div>
              <div class="text-[13px] font-semibold text-slate-900">{{ b.name }}</div>
              <div class="text-[12px] capitalize text-slate-500">
                {{ b.period }} {{ b.categoryName ? `• ${b.categoryName}` : '' }}
              </div>
            </div>
            <div class="text-right text-[12px] font-medium" :class="b.overBudget ? 'text-rose-600' : 'text-slate-700'">
              {{ formatMoney(b.spentMinor, 'BDT', false) }} / {{ formatMoney(b.amountMinor, 'BDT', false) }}
            </div>
          </div>
          <div class="mt-3 h-2 overflow-hidden rounded-full bg-black/5">
            <div
              class="h-2 rounded-full transition-all duration-500"
              :class="b.overBudget ? 'bg-rose-500' : 'bg-indigo-600/80'"
              :style="{ width: `${b.pct}%` }"
            />
          </div>
          <div v-if="b.overBudget" class="mt-2 text-[11px] font-medium text-rose-600">Over budget warning</div>
          <div class="mt-3 flex gap-2">
            <PfButton variant="ghost" @click="openEdit(b)">Edit</PfButton>
            <PfButton variant="ghost" @click="store.archive(b.uuid)">Archive</PfButton>
          </div>
        </PfCard>
      </div>
    </div>
  </div>

  <PfSlideover :open="slideOpen" title="Budget" @close="slideOpen = false">
    <form class="space-y-3" @submit.prevent="save">
      <PfInput v-model="form.name" label="Name" />
      <label class="block">
        <span class="mb-1 block text-[11px] font-medium text-slate-500">Period</span>
        <select v-model="form.period" class="w-full rounded-2xl bg-white/70 px-3 py-2 text-[13px] ring-1 ring-black/10">
          <option value="monthly">Monthly</option>
          <option value="weekly">Weekly</option>
        </select>
      </label>
      <PfInput v-model="form.amount" label="Budget amount" placeholder="20000" />
      <label class="block">
        <span class="mb-1 block text-[11px] font-medium text-slate-500">Category (optional)</span>
        <select v-model="form.categoryUuid" class="w-full rounded-2xl bg-white/70 px-3 py-2 text-[13px] ring-1 ring-black/10">
          <option value="">All expenses</option>
          <option v-for="c in catStore.expenseCategories" :key="c.uuid" :value="c.uuid">{{ c.name }}</option>
        </select>
      </label>
      <PfButton type="submit" variant="primary" class="w-full">Save</PfButton>
    </form>
  </PfSlideover>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import type { Budget, BudgetPeriod } from '../types/budgets'
import { useBudgetsStore } from '../stores/budgets'
import { useCategoriesStore } from '../stores/categories'
import { useTransactionsStore } from '../stores/transactions'
import { formatMoney, parseMoneyToMinor } from '../utils/money'
import PfButton from '../components/ui/PfButton.vue'
import PfCard from '../components/ui/PfCard.vue'
import PfInput from '../components/ui/PfInput.vue'
import PfSlideover from '../components/ui/PfSlideover.vue'

const store = useBudgetsStore()
const catStore = useCategoriesStore()
const txStore = useTransactionsStore()
const slideOpen = ref(false)
const editing = ref<Budget | null>(null)
const form = reactive({ name: '', period: 'monthly' as BudgetPeriod, amount: '', categoryUuid: '' })

onMounted(async () => {
  catStore.load()
  if (!txStore.items.length) await txStore.loadFirstPage()
  store.load()
})

function openCreate() {
  editing.value = null
  form.name = ''
  form.period = 'monthly'
  form.amount = ''
  form.categoryUuid = ''
  slideOpen.value = true
}

function openEdit(b: Budget) {
  editing.value = b
  form.name = b.name
  form.period = b.period
  form.amount = (b.amountMinor / 100).toFixed(2)
  form.categoryUuid = b.categoryUuid ?? ''
  slideOpen.value = true
}

function save() {
  const input = {
    name: form.name,
    period: form.period,
    amountMinor: parseMoneyToMinor(form.amount),
    currencyCode: 'BDT',
    categoryUuid: form.categoryUuid || null,
    status: 'active' as const,
  }
  if (editing.value) store.update(editing.value.uuid, input)
  else store.create(input)
  slideOpen.value = false
}
</script>
