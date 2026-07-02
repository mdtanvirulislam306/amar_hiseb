<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-2">
      <div class="min-w-0 flex-1">
        <div class="text-[13px] font-semibold text-slate-900">Accounts</div>
        <div class="text-[12px] text-slate-500">
          Total balance: {{ formatMoney(store.totalBalanceMinor, 'BDT', false) }}
        </div>
      </div>
      <PfButton variant="primary" @click="openCreate">Add account</PfButton>
    </div>

    <div v-if="store.loading" class="grid grid-cols-12 gap-4">
      <div v-for="i in 3" :key="i" class="col-span-12 md:col-span-6 xl:col-span-4">
        <PfSkeleton :height="88" :width="400" />
      </div>
    </div>

    <div v-else-if="!store.items.length" class="rounded-[var(--pf-radius-xl)] bg-white/70 p-8 text-center ring-1 ring-black/5">
      <div class="text-[13px] font-medium text-slate-700">No accounts yet</div>
      <div class="mt-1 text-[12px] text-slate-500">Add your first wallet, bank, or mobile banking account.</div>
      <PfButton class="mt-4" variant="primary" @click="openCreate">Add account</PfButton>
    </div>

    <div v-else class="grid grid-cols-12 gap-4">
      <div v-for="acc in store.items" :key="acc.uuid" class="col-span-12 md:col-span-6 xl:col-span-4">
        <PfCard padding="md" class="group cursor-pointer transition hover:shadow-md" @click="openEdit(acc)">
          <div class="flex items-center gap-3">
            <div
              class="grid size-10 place-items-center rounded-2xl text-[11px] font-bold text-white ring-1 ring-black/5"
              :style="{ background: acc.color ?? '#5866ff' }"
            >
              {{ acc.name.slice(0, 2).toUpperCase() }}
            </div>
            <div class="min-w-0 flex-1">
              <div class="truncate text-[13px] font-semibold text-slate-900">{{ acc.name }}</div>
              <div class="truncate text-[12px] capitalize text-slate-500">{{ acc.kind.replace('_', ' ') }} • {{ acc.currencyCode }}</div>
            </div>
            <div class="text-right">
              <div class="text-[13px] font-semibold text-slate-900">{{ formatMoney(acc.currentBalanceMinor, acc.currencyCode, false) }}</div>
              <div class="text-[11px] text-slate-500">Current</div>
            </div>
          </div>
          <div class="mt-3 flex gap-2 opacity-0 transition group-hover:opacity-100">
            <PfButton variant="ghost" @click.stop="openEdit(acc)">Edit</PfButton>
            <PfButton variant="ghost" @click.stop="confirmArchive(acc)">Archive</PfButton>
          </div>
        </PfCard>
      </div>
    </div>
  </div>

  <PfSlideover :open="slideOpen" :title="editing ? 'Edit account' : 'New account'" @close="slideOpen = false">
    <form class="space-y-3" @submit.prevent="save">
      <PfInput v-model="form.name" label="Name" placeholder="e.g. Bkash" />
      <label class="block">
        <span class="mb-1 block text-[11px] font-medium text-slate-500">Type</span>
        <select v-model="form.kind" class="w-full rounded-2xl bg-white/70 px-3 py-2 text-[13px] ring-1 ring-black/10">
          <option value="cash">Cash</option>
          <option value="wallet">Wallet</option>
          <option value="bank">Bank</option>
          <option value="credit_card">Credit Card</option>
          <option value="mobile">Mobile (Bkash/Nagad)</option>
          <option value="savings">Savings</option>
        </select>
      </label>
      <PfInput v-model="form.balance" label="Opening balance" placeholder="0.00" />
      <PfInput v-model="form.color" label="Color" placeholder="#5866ff" />
      <PfButton type="submit" variant="primary" class="w-full">{{ editing ? 'Save changes' : 'Create account' }}</PfButton>
    </form>
  </PfSlideover>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import type { Account, AccountKind } from '../types/accounts'
import { useAccountsStore } from '../stores/accounts'
import { formatMoney, parseMoneyToMinor } from '../utils/money'
import PfButton from '../components/ui/PfButton.vue'
import PfCard from '../components/ui/PfCard.vue'
import PfInput from '../components/ui/PfInput.vue'
import PfSlideover from '../components/ui/PfSlideover.vue'
import PfSkeleton from '../components/ui/PfSkeleton.vue'

const store = useAccountsStore()
const slideOpen = ref(false)
const editing = ref<Account | null>(null)
const form = reactive({ name: '', kind: 'wallet' as AccountKind, balance: '0', color: '#5866ff' })

onMounted(() => store.load())

function openCreate() {
  editing.value = null
  form.name = ''
  form.kind = 'wallet'
  form.balance = '0'
  form.color = '#5866ff'
  slideOpen.value = true
}

function openEdit(acc: Account) {
  editing.value = acc
  form.name = acc.name
  form.kind = acc.kind
  form.balance = (acc.openingBalanceMinor / 100).toFixed(2)
  form.color = acc.color ?? '#5866ff'
  slideOpen.value = true
}

function save() {
  const opening = parseMoneyToMinor(form.balance)
  if (editing.value) {
    store.update(editing.value.uuid, { name: form.name, kind: form.kind, color: form.color })
  } else {
    store.create({
      name: form.name,
      kind: form.kind,
      openingBalanceMinor: opening,
      currencyCode: 'BDT',
      color: form.color,
      status: 'active',
    })
  }
  slideOpen.value = false
}

function confirmArchive(acc: Account) {
  if (confirm(`Archive "${acc.name}"?`)) store.archive(acc.uuid)
}
</script>
