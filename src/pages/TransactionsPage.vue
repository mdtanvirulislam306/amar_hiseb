<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-2">
      <div class="min-w-0 flex-1">
        <div class="text-[13px] font-semibold text-slate-900">Transactions</div>
        <div class="text-[12px] text-slate-500">
          {{ store.queryPreviewText }}
        </div>
      </div>

      <PfButton variant="secondary" @click="filtersOpen = true">Filters</PfButton>

      <select
        class="rounded-2xl bg-white/70 px-3 py-2 text-[12px] font-medium ring-1 ring-black/5"
        :value="selectedPresetId"
        @change="onPresetChange"
      >
        <option value="">Presets</option>
        <option v-for="p in store.presets" :key="p.id" :value="p.id">{{ p.name }}</option>
      </select>

      <PfButton variant="ghost" @click="presetOpen = true">Save preset</PfButton>

      <PfButton variant="primary" @click="txOpen = true">Add</PfButton>
    </div>

    <div class="grid grid-cols-12 gap-4">
      <div class="col-span-12 xl:col-span-4">
        <PfCard class="space-y-3" padding="md">
          <div class="flex items-center justify-between">
            <div class="text-[12px] font-medium text-slate-500">Quick add</div>
            <div class="text-[11px] text-slate-400">UI-first</div>
          </div>
          <div class="grid grid-cols-3 gap-2">
            <PfButton variant="secondary" @click="store.addQuick('income')">Income</PfButton>
            <PfButton variant="secondary" @click="store.addQuick('expense')">Expense</PfButton>
            <PfButton variant="secondary" @click="store.addQuick('transfer')">Transfer</PfButton>
          </div>

          <div class="h-px bg-black/5" />

          <div class="text-[12px] font-medium text-slate-500">Status</div>
          <div class="rounded-2xl bg-white/70 p-3 text-[12px] ring-1 ring-black/5">
            <div v-if="store.loading">Loading…</div>
            <div v-else-if="store.error" class="text-rose-700">Error: {{ store.error }}</div>
            <div v-else class="text-slate-600">Showing {{ store.items.length }} items</div>
          </div>
        </PfCard>
      </div>

      <div class="col-span-12 xl:col-span-8">
        <PfCard padding="md">
          <div class="flex items-center justify-between">
            <div class="text-[12px] font-medium text-slate-500">List</div>
            <PfButton v-if="store.hasMore" variant="ghost" :disabled="store.loading" @click="store.loadMore()">
              Load more
            </PfButton>
          </div>

          <div class="mt-3 h-[560px]">
            <RecycleScroller
              :items="store.items"
              :item-size="72"
              key-field="uuid"
              class="h-full"
              :prerender="10"
            >
              <template #default="{ item }">
                <div class="pb-2">
                  <div
                    class="flex items-center gap-3 rounded-2xl bg-white/70 px-3 py-2 ring-1 ring-black/5 hover:bg-white/80"
                  >
                    <div class="size-10 rounded-2xl bg-slate-100 ring-1 ring-black/5" />
                    <div class="min-w-0 flex-1">
                      <div class="truncate text-[13px] font-semibold text-slate-900">
                        {{ item.categoryName ?? item.kind }}
                      </div>
                      <div class="truncate text-[12px] text-slate-500">
                        {{ item.accountName ?? '—' }} • {{ formatDate(item.dateTime) }}
                      </div>
                    </div>
                    <div class="text-right">
                      <div class="text-[13px] font-semibold" :class="item.amountMinor < 0 ? 'text-slate-900' : 'text-indigo-700'">
                        {{ formatMoney(item.amountMinor, item.currencyCode) }}
                      </div>
                      <button class="mt-1 text-[11px] font-medium text-slate-500 hover:text-rose-700" @click="store.remove(item.uuid)">
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </template>
            </RecycleScroller>
          </div>
        </PfCard>
      </div>
    </div>
  </div>

  <FilterBuilderModal v-model="store.query" :open="filtersOpen" @close="filtersOpen = false" />

  <PfModal :open="presetOpen" title="Save preset" subtitle="Name this filter preset for quick reuse." @close="presetOpen = false">
    <div class="space-y-3">
      <PfInput v-model="presetName" label="Preset name" placeholder="e.g. This month • Food + Transport" />
    </div>
    <template #footer>
      <PfButton variant="ghost" @click="presetOpen = false">Cancel</PfButton>
      <PfButton
        variant="primary"
        :disabled="!presetName.trim()"
        @click="
          store.savePreset(presetName.trim());
          presetName = '';
          presetOpen = false
        "
      >
        Save
      </PfButton>
    </template>
  </PfModal>

  <PfSlideover :open="txOpen" title="New transaction" subtitle="Full entry with account & category" @close="txOpen = false">
    <form class="space-y-3" @submit.prevent="saveTx">
      <label class="block">
        <span class="mb-1 block text-[11px] font-medium text-slate-500">Type</span>
        <select v-model="txForm.kind" class="w-full rounded-2xl bg-white/70 px-3 py-2 text-[13px] ring-1 ring-black/10">
          <option value="income">Income</option>
          <option value="expense">Expense</option>
          <option value="transfer">Transfer</option>
        </select>
      </label>
      <PfInput v-model="txForm.amount" label="Amount" placeholder="500.00" />
      <label class="block">
        <span class="mb-1 block text-[11px] font-medium text-slate-500">Account</span>
        <select v-model="txForm.accountUuid" class="w-full rounded-2xl bg-white/70 px-3 py-2 text-[13px] ring-1 ring-black/10">
          <option v-for="a in accStore.items" :key="a.uuid" :value="a.uuid">{{ a.name }}</option>
        </select>
      </label>
      <label v-if="txForm.kind === 'transfer'" class="block">
        <span class="mb-1 block text-[11px] font-medium text-slate-500">To account</span>
        <select v-model="txForm.accountToUuid" class="w-full rounded-2xl bg-white/70 px-3 py-2 text-[13px] ring-1 ring-black/10">
          <option v-for="a in accStore.items" :key="a.uuid" :value="a.uuid">{{ a.name }}</option>
        </select>
      </label>
      <label v-if="txForm.kind !== 'transfer'" class="block">
        <span class="mb-1 block text-[11px] font-medium text-slate-500">Category</span>
        <select v-model="txForm.categoryUuid" class="w-full rounded-2xl bg-white/70 px-3 py-2 text-[13px] ring-1 ring-black/10">
          <option value="">—</option>
          <option
            v-for="c in txForm.kind === 'income' ? catStore.incomeCategories : catStore.expenseCategories"
            :key="c.uuid"
            :value="c.uuid"
          >
            {{ c.name }}
          </option>
        </select>
      </label>
      <PfInput v-model="txForm.notes" label="Notes" placeholder="Optional" />
      <PfButton type="submit" variant="primary" class="w-full">Save transaction</PfButton>
    </form>
  </PfSlideover>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue'
import dayjs from 'dayjs'
import { RecycleScroller } from 'vue-virtual-scroller'

import PfButton from '../components/ui/PfButton.vue'
import PfCard from '../components/ui/PfCard.vue'
import PfModal from '../components/ui/PfModal.vue'
import PfInput from '../components/ui/PfInput.vue'
import PfSlideover from '../components/ui/PfSlideover.vue'
import FilterBuilderModal from '../components/filters/FilterBuilderModal.vue'
import { useTransactionsStore } from '../stores/transactions'
import { useAccountsStore } from '../stores/accounts'
import { useCategoriesStore } from '../stores/categories'
import type { TransactionKind } from '../types/transactions'
import { formatMoney, parseMoneyToMinor } from '../utils/money'

const store = useTransactionsStore()
const accStore = useAccountsStore()
const catStore = useCategoriesStore()

const filtersOpen = ref(false)
const presetOpen = ref(false)
const presetName = ref('')
const selectedPresetId = ref('')
const txOpen = ref(false)

const txForm = reactive({
  kind: 'expense' as TransactionKind,
  amount: '',
  accountUuid: '',
  accountToUuid: '',
  categoryUuid: '',
  notes: '',
})

onMounted(() => {
  accStore.load()
  catStore.load()
  void store.loadFirstPage()
  if (accStore.items[0]) txForm.accountUuid = accStore.items[0].uuid
})

watch(
  () => accStore.items,
  (items) => {
    if (!txForm.accountUuid && items[0]) txForm.accountUuid = items[0].uuid
  },
  { immediate: true },
)

async function saveTx() {
  let amount = parseMoneyToMinor(txForm.amount)
  if (txForm.kind === 'expense' || txForm.kind === 'transfer') amount = -Math.abs(amount)
  else amount = Math.abs(amount)

  await store.create({
    kind: txForm.kind,
    dateTime: dayjs().toISOString(),
    amountMinor: amount,
    currencyCode: 'BDT',
    accountUuid: txForm.accountUuid,
    accountToUuid: txForm.kind === 'transfer' ? txForm.accountToUuid : undefined,
    categoryUuid: txForm.categoryUuid || undefined,
    notes: txForm.notes || undefined,
  })
  txForm.amount = ''
  txForm.notes = ''
  txOpen.value = false
}

function onPresetChange(e: Event) {
  const id = (e.target as HTMLSelectElement).value
  selectedPresetId.value = id
  if (id) store.applyPreset(id)
}

function formatDate(iso: string) {
  return dayjs(iso).format('ddd, MMM D • HH:mm')
}
</script>

