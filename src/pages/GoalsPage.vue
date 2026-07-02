<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-2">
      <div class="min-w-0 flex-1">
        <div class="text-[13px] font-semibold text-slate-900">Goals</div>
        <div class="text-[12px] text-slate-500">Savings targets with contribution history</div>
      </div>
      <PfButton variant="primary" @click="openCreate">Add goal</PfButton>
    </div>

    <div class="grid grid-cols-12 gap-4">
      <div v-for="g in store.withProgress" :key="g.uuid" class="col-span-12 md:col-span-6 xl:col-span-4">
        <PfCard padding="md">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <div class="truncate text-[13px] font-semibold text-slate-900">{{ g.name }}</div>
              <div class="truncate text-[12px] text-slate-500">
                {{ g.deadline ? `Deadline: ${g.deadline}` : 'No deadline' }}
              </div>
            </div>
            <div class="text-[12px] font-medium text-slate-700">
              {{ formatMoney(g.currentAmountMinor, 'BDT', false) }} / {{ formatMoney(g.targetAmountMinor, 'BDT', false) }}
            </div>
          </div>
          <div class="mt-3 h-2 overflow-hidden rounded-full bg-black/5">
            <div class="h-2 rounded-full bg-violet-600/80 transition-all duration-500" :style="{ width: `${g.pct}%` }" />
          </div>
          <div class="mt-2 text-[11px] text-slate-500">{{ g.pct }}% complete</div>
          <div class="mt-3 flex gap-2">
            <PfButton variant="secondary" @click="openContribute(g.uuid)">Contribute</PfButton>
            <PfButton variant="ghost" @click="store.archive(g.uuid)">Archive</PfButton>
          </div>
        </PfCard>
      </div>
    </div>
  </div>

  <PfSlideover :open="createOpen" title="New goal" @close="createOpen = false">
    <form class="space-y-3" @submit.prevent="saveGoal">
      <PfInput v-model="goalForm.name" label="Goal name" />
      <PfInput v-model="goalForm.target" label="Target amount" />
      <PfInput v-model="goalForm.deadline" label="Deadline" placeholder="YYYY-MM-DD" />
      <PfButton type="submit" variant="primary" class="w-full">Create goal</PfButton>
    </form>
  </PfSlideover>

  <PfModal :open="contribOpen" title="Add contribution" @close="contribOpen = false">
    <form class="space-y-3" @submit.prevent="saveContrib">
      <PfInput v-model="contribForm.amount" label="Amount" placeholder="5000" />
      <PfInput v-model="contribForm.notes" label="Notes" placeholder="Optional" />
      <PfButton type="submit" variant="primary" class="w-full">Add</PfButton>
    </form>
  </PfModal>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useGoalsStore } from '../stores/goals'
import { formatMoney, parseMoneyToMinor } from '../utils/money'
import PfButton from '../components/ui/PfButton.vue'
import PfCard from '../components/ui/PfCard.vue'
import PfInput from '../components/ui/PfInput.vue'
import PfModal from '../components/ui/PfModal.vue'
import PfSlideover from '../components/ui/PfSlideover.vue'

const store = useGoalsStore()
const createOpen = ref(false)
const contribOpen = ref(false)
const contribGoalUuid = ref('')
const goalForm = reactive({ name: '', target: '', deadline: '' })
const contribForm = reactive({ amount: '', notes: '' })

onMounted(() => store.load())

function openCreate() {
  goalForm.name = ''
  goalForm.target = ''
  goalForm.deadline = ''
  createOpen.value = true
}

function saveGoal() {
  store.create({
    name: goalForm.name,
    targetAmountMinor: parseMoneyToMinor(goalForm.target),
    currencyCode: 'BDT',
    deadline: goalForm.deadline || null,
    status: 'active',
  })
  createOpen.value = false
}

function openContribute(uuid: string) {
  contribGoalUuid.value = uuid
  contribForm.amount = ''
  contribForm.notes = ''
  contribOpen.value = true
}

function saveContrib() {
  store.contribute(contribGoalUuid.value, parseMoneyToMinor(contribForm.amount), contribForm.notes || undefined)
  contribOpen.value = false
}
</script>
