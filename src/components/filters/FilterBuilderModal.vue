<template>
  <PfModal :open="open" title="Filters" subtitle="Build powerful Gmail-style filters. Save as presets when ready." @close="$emit('close')">
    <div class="space-y-4">
      <div class="grid grid-cols-2 gap-3">
        <label class="block">
          <div class="mb-1 text-[11px] font-medium text-slate-500">Date preset</div>
          <select
            class="w-full rounded-2xl bg-white/70 px-3 py-2 text-[13px] ring-1 ring-black/10"
            :value="modelValue.datePreset"
            @change="setDatePreset(($event.target as HTMLSelectElement).value as any)"
          >
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="thisWeek">This week</option>
            <option value="lastWeek">Last week</option>
            <option value="thisMonth">This month</option>
            <option value="lastMonth">Last month</option>
            <option value="thisQuarter">This quarter</option>
            <option value="lastQuarter">Last quarter</option>
            <option value="thisYear">This year</option>
            <option value="custom">Custom</option>
          </select>
        </label>

        <label class="block">
          <div class="mb-1 text-[11px] font-medium text-slate-500">Sort</div>
          <select
            class="w-full rounded-2xl bg-white/70 px-3 py-2 text-[13px] ring-1 ring-black/10"
            :value="modelValue.sort"
            @change="patch({ sort: ($event.target as HTMLSelectElement).value as any })"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="highest">Highest amount</option>
            <option value="lowest">Lowest amount</option>
          </select>
        </label>
      </div>

      <div v-if="modelValue.datePreset === 'custom'" class="grid grid-cols-2 gap-3">
        <PfInput
          :model-value="modelValue.dateFrom ?? ''"
          label="From"
          placeholder="YYYY-MM-DD"
          @update:model-value="(v) => patch({ dateFrom: v })"
        />
        <PfInput
          :model-value="modelValue.dateTo ?? ''"
          label="To"
          placeholder="YYYY-MM-DD"
          @update:model-value="(v) => patch({ dateTo: v })"
        />
      </div>

      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <div class="text-[12px] font-medium text-slate-600">Conditions</div>
          <PfButton variant="ghost" @click="addRule()">Add rule</PfButton>
        </div>

        <div v-for="(g, gIdx) in modelValue.groups" :key="g.id" class="rounded-[var(--pf-radius-xl)] bg-white/60 p-3 ring-1 ring-black/5">
          <div class="mb-2 flex items-center justify-between">
            <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Group {{ gIdx + 1 }} ({{ g.op.toUpperCase() }})
            </div>
            <div class="flex items-center gap-2">
              <select
                class="rounded-xl bg-white/70 px-2 py-1 text-[12px] ring-1 ring-black/10"
                :value="g.op"
                @change="setGroupOp(g.id, ($event.target as HTMLSelectElement).value as any)"
              >
                <option value="and">AND</option>
                <option value="or">OR</option>
              </select>
              <PfButton variant="ghost" @click="removeGroup(g.id)">Remove</PfButton>
            </div>
          </div>

          <div v-if="!g.rules.length" class="rounded-2xl bg-white/70 p-3 text-[12px] text-slate-500 ring-1 ring-black/5">
            No rules yet. Add one to start building.
          </div>

          <div v-for="r in g.rules" :key="r.id" class="mt-2 grid grid-cols-12 gap-2">
            <select
              class="col-span-4 rounded-2xl bg-white/70 px-3 py-2 text-[13px] ring-1 ring-black/10"
              :value="r.field"
              @change="setRule(r.id, { field: ($event.target as HTMLSelectElement).value as any })"
            >
              <option value="keyword">Keyword</option>
              <option value="amount">Amount</option>
              <option value="date">Date</option>
              <option value="account">Account</option>
              <option value="category">Category</option>
              <option value="tag">Tag</option>
              <option value="paymentMethod">Payment method</option>
            </select>

            <select
              class="col-span-3 rounded-2xl bg-white/70 px-3 py-2 text-[13px] ring-1 ring-black/10"
              :value="r.op"
              @change="setRule(r.id, { op: ($event.target as HTMLSelectElement).value as any })"
            >
              <option value="contains">Contains</option>
              <option value="equals">Equals</option>
              <option value="gt">&gt;</option>
              <option value="lt">&lt;</option>
              <option value="between">Between</option>
              <option value="in">In</option>
            </select>

            <input
              class="col-span-4 rounded-2xl bg-white/70 px-3 py-2 text-[13px] ring-1 ring-black/10 placeholder:text-slate-400"
              :placeholder="valuePlaceholder(r.field, r.op)"
              :value="String(r.value ?? '')"
              @input="setRule(r.id, { value: ($event.target as HTMLInputElement).value })"
            />

            <button
              class="col-span-1 rounded-2xl bg-white/70 px-2 py-2 text-[12px] font-medium text-slate-600 ring-1 ring-black/10 hover:bg-white/80"
              type="button"
              @click="removeRule(r.id)"
              aria-label="Remove rule"
            >
              ×
            </button>
          </div>
        </div>

        <PfButton variant="secondary" @click="addGroup()">Add group</PfButton>
      </div>
    </div>

    <template #footer>
      <PfButton variant="ghost" @click="$emit('close')">Done</PfButton>
    </template>
  </PfModal>
</template>

<script setup lang="ts">
import PfModal from '../ui/PfModal.vue'
import PfInput from '../ui/PfInput.vue'
import PfButton from '../ui/PfButton.vue'
import type { FilterGroup, FilterRule, TransactionQuery } from '../../types/transactions'
import { uid } from '../../utils/ids'

const props = defineProps<{ open: boolean; modelValue: TransactionQuery }>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: TransactionQuery): void
  (e: 'close'): void
}>()

function patch(p: Partial<TransactionQuery>) {
  emit('update:modelValue', { ...props.modelValue, ...p })
}

function setDatePreset(preset: TransactionQuery['datePreset']) {
  patch({ datePreset: preset })
}

function addGroup() {
  patch({
    groups: [...props.modelValue.groups, { id: uid('grp'), op: 'and', rules: [] }],
  })
}

function removeGroup(id: string) {
  const next = props.modelValue.groups.filter((g) => g.id !== id)
  patch({ groups: next.length ? next : [{ id: uid('grp'), op: 'and', rules: [] }] })
}

function setGroupOp(id: string, op: FilterGroup['op']) {
  patch({
    groups: props.modelValue.groups.map((g) => (g.id === id ? { ...g, op } : g)),
  })
}

function addRule() {
  const group = props.modelValue.groups[0]
  const rule: FilterRule = { id: uid('rule'), field: 'keyword', op: 'contains', value: '' }
  patch({
    groups: props.modelValue.groups.map((g) => (g.id === group.id ? { ...g, rules: [...g.rules, rule] } : g)),
  })
}

function setRule(ruleId: string, patchRule: Partial<FilterRule>) {
  patch({
    groups: props.modelValue.groups.map((g) => ({
      ...g,
      rules: g.rules.map((r) => (r.id === ruleId ? { ...r, ...patchRule } : r)),
    })),
  })
}

function removeRule(ruleId: string) {
  patch({
    groups: props.modelValue.groups.map((g) => ({ ...g, rules: g.rules.filter((r) => r.id !== ruleId) })),
  })
}

function valuePlaceholder(field: FilterRule['field'], op: FilterRule['op']) {
  if (field === 'amount' && op === 'between') return 'min,max (e.g. 100,500)'
  if (field === 'amount') return 'amount'
  if (field === 'keyword') return 'notes, reference, etc.'
  if (op === 'in') return 'comma separated'
  return 'value'
}
</script>

