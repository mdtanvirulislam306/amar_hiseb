<template>
  <div class="min-h-dvh">
    <div class="grid min-h-dvh grid-cols-1 gap-4 p-3 lg:grid-cols-[280px_1fr] lg:gap-5 lg:p-5">
      <!-- Desktop sidebar -->
      <aside
        class="pf-glass-strong sticky top-5 hidden h-[calc(100dvh-40px)] rounded-[var(--pf-radius-3xl)] shadow-[var(--pf-shadow-ring)] lg:block"
      >
        <div class="flex h-full flex-col p-4">
          <BrandHeader />

          <nav class="mt-4 flex flex-1 flex-col gap-2">
            <NavSection title="Core" :items="primaryNav" />
            <div class="my-2 h-px bg-black/5" />
            <NavSection title="Insights" :items="secondaryNav" />
          </nav>

          <QuickAdd />
        </div>
      </aside>

      <main class="flex min-w-0 flex-col gap-4 lg:gap-5">
        <!-- Mobile header -->
        <header class="pf-glass-strong z-10 flex items-center gap-3 rounded-[var(--pf-radius-3xl)] px-3 py-3 shadow-[var(--pf-shadow-ring)] ring-1 ring-black/5 lg:hidden">
          <button
            class="grid size-10 place-items-center rounded-2xl bg-white/75 text-slate-900 shadow-sm ring-1 ring-black/5"
            type="button"
            aria-label="Open menu"
            @click="mobileNavOpen = true"
          >
            ☰
          </button>
          <div class="min-w-0 flex-1">
            <div class="truncate text-[13px] font-semibold tracking-tight text-slate-900">{{ title }}</div>
            <div class="truncate text-[12px] text-slate-500">{{ subtitle }}</div>
          </div>
        </header>

        <!-- Desktop header -->
        <header
          class="pf-glass-strong sticky top-5 z-10 hidden items-center gap-3 rounded-[var(--pf-radius-3xl)] px-4 py-3 shadow-[var(--pf-shadow-ring)] lg:flex"
        >
          <div class="min-w-0">
            <div class="truncate text-[13px] font-semibold tracking-tight text-slate-900">
              {{ title }}
            </div>
            <div class="truncate text-[12px] text-slate-500">
              {{ subtitle }}
            </div>
          </div>

          <div class="ml-auto flex items-center gap-2">
            <button
              class="rounded-2xl bg-white/75 px-3 py-2 text-[12px] font-semibold shadow-sm ring-1 ring-black/5 transition hover:bg-white/90 hover:shadow active:translate-y-[0.5px]"
              type="button"
            >
              Ctrl K
            </button>
            <button
              class="rounded-2xl bg-white/75 px-3 py-2 text-[12px] font-semibold shadow-sm ring-1 ring-black/5 transition hover:bg-white/90 hover:shadow active:translate-y-[0.5px]"
              type="button"
            >
              Notifications
            </button>
          </div>
        </header>

        <section class="min-w-0">
          <div class="rounded-[var(--pf-radius-3xl)] bg-white/55 p-4 shadow-[var(--pf-shadow-ring)] ring-1 ring-black/5 lg:p-5">
            <slot />
          </div>
        </section>
      </main>
    </div>
  </div>

  <PfToastHost />

  <!-- Mobile nav drawer -->
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="mobileNavOpen"
        class="fixed inset-0 z-40 bg-black/25 backdrop-blur-[3px] lg:hidden"
        @click.self="mobileNavOpen = false"
      />
    </Transition>
    <Transition name="leftsheet">
      <aside
        v-if="mobileNavOpen"
        class="pf-glass-strong fixed left-3 top-3 z-50 h-[calc(100dvh-24px)] w-[min(340px,calc(100vw-24px))] rounded-[var(--pf-radius-3xl)] p-4 shadow-[var(--pf-shadow-lift)] ring-1 ring-black/10 lg:hidden"
      >
        <div class="flex h-full flex-col">
          <div class="flex items-center justify-between">
            <BrandHeader />
            <button
              class="rounded-2xl bg-white/75 px-3 py-2 text-[12px] font-semibold shadow-sm ring-1 ring-black/5"
              type="button"
              @click="mobileNavOpen = false"
            >
              Close
            </button>
          </div>

          <nav class="mt-4 flex flex-1 flex-col gap-2 overflow-auto pr-1">
            <NavSection title="Core" :items="primaryNav" @click="mobileNavOpen = false" />
            <div class="my-2 h-px bg-black/5" />
            <NavSection title="Insights" :items="secondaryNav" @click="mobileNavOpen = false" />
          </nav>

          <QuickAdd class="mt-3" />
        </div>
      </aside>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, defineComponent, h, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { primaryNav, secondaryNav } from '../constants/nav'
import NavSection from './parts/NavSection.vue'
import PfToastHost from '../components/ui/PfToastHost.vue'
import { useTransactionsStore } from '../stores/transactions'
import type { TransactionKind } from '../types/transactions'

const route = useRoute()
const router = useRouter()
const txStore = useTransactionsStore()
const mobileNavOpen = ref(false)

async function quickAdd(kind: TransactionKind) {
  if (route.name !== 'transactions') await router.push({ name: 'transactions' })
  await txStore.addQuick(kind)
}

const BrandHeader = defineComponent({
  name: 'BrandHeader',
  setup() {
    return () =>
      h('div', { class: 'flex items-center gap-3 px-2 py-2' }, [
        h(
          'div',
          {
            class:
              'grid size-10 place-items-center rounded-2xl bg-white/75 shadow-[var(--pf-shadow-soft)] ring-1 ring-black/5',
          },
          [
            h('div', {
              class:
                'size-5 rounded-xl bg-gradient-to-br from-[rgb(var(--pf-accent))] via-[rgb(var(--pf-accent-2))] to-[rgb(var(--pf-accent-3))]',
            }),
          ],
        ),
        h('div', { class: 'min-w-0' }, [
          h('div', { class: 'truncate text-[13px] font-semibold tracking-tight text-slate-900' }, 'Amar Hiseb'),
          h('div', { class: 'truncate text-[12px] text-slate-500' }, 'Personal Finance'),
        ]),
      ])
  },
})

const QuickAdd = defineComponent({
  name: 'QuickAdd',
  setup(_, { attrs }) {
    return () =>
      h(
        'div',
        { class: ['rounded-[var(--pf-radius-2xl)] bg-white/55 p-3 ring-1 ring-black/5', attrs.class] },
        [
          h('div', { class: 'text-[12px] font-medium text-slate-700' }, 'Quick add'),
          h('div', { class: 'mt-2 grid grid-cols-3 gap-2' }, [
            h(
              'button',
              {
                class:
                  'rounded-xl bg-white/75 px-2 py-2 text-[12px] font-semibold shadow-sm ring-1 ring-black/5 transition hover:bg-white/90 hover:shadow active:translate-y-[0.5px]',
                type: 'button',
                onClick: () => void quickAdd('income'),
              },
              'Income',
            ),
            h(
              'button',
              {
                class:
                  'rounded-xl bg-white/75 px-2 py-2 text-[12px] font-semibold shadow-sm ring-1 ring-black/5 transition hover:bg-white/90 hover:shadow active:translate-y-[0.5px]',
                type: 'button',
                onClick: () => void quickAdd('expense'),
              },
              'Expense',
            ),
            h(
              'button',
              {
                class:
                  'rounded-xl bg-white/75 px-2 py-2 text-[12px] font-semibold shadow-sm ring-1 ring-black/5 transition hover:bg-white/90 hover:shadow active:translate-y-[0.5px]',
                type: 'button',
                onClick: () => void quickAdd('transfer'),
              },
              'Transfer',
            ),
          ]),
        ],
      )
  },
})

const title = computed(() => {
  const byName: Record<string, string> = {
    dashboard: 'Dashboard',
    transactions: 'Transactions',
    accounts: 'Accounts',
    categories: 'Categories',
    budgets: 'Budgets',
    goals: 'Goals',
    reports: 'Reports',
    analytics: 'Analytics',
    calendar: 'Calendar',
    settings: 'Settings',
  }
  return byName[String(route.name ?? '')] ?? 'Amar Hiseb'
})

const subtitle = computed(() => {
  const byName: Record<string, string> = {
    dashboard: 'Today’s overview across balances, budgets, and goals.',
    transactions: 'Filter, review, and refine your money flow.',
    accounts: 'All wallets, banks, and credit accounts in one place.',
    categories: 'Unlimited nested categories with clean structure.',
    budgets: 'Track spending, progress, and overshoot warnings.',
    goals: 'Targets, deadlines, and contribution history.',
    reports: 'Period reports with export-ready visuals.',
    analytics: 'Trends, comparisons, and deep insights.',
    calendar: 'Heatmap + daily activity for your finances.',
    settings: 'Theme, currency, backup, and shortcuts.',
  }
  return byName[String(route.name ?? '')] ?? 'Premium personal finance.'
})
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 140ms ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.leftsheet-enter-active,
.leftsheet-leave-active {
  transition: transform 200ms ease, opacity 200ms ease;
}
.leftsheet-enter-from,
.leftsheet-leave-to {
  transform: translateX(-10px);
  opacity: 0;
}
</style>

