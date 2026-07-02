<template>
  <div class="space-y-4">
    <div>
      <div class="text-[13px] font-semibold text-slate-900">Settings</div>
      <div class="text-[12px] text-slate-500">Theme, currency, backup, import/export</div>
    </div>

    <div class="grid grid-cols-12 gap-4">
      <div class="col-span-12 xl:col-span-4">
        <PfCard padding="md" class="space-y-4">
          <div>
            <div class="text-[12px] font-medium text-slate-500">Theme</div>
            <div class="mt-3 flex gap-2">
              <PfButton
                v-for="m in (['light', 'dark', 'system'] as const)"
                :key="m"
                :variant="theme.mode === m ? 'primary' : 'secondary'"
                @click="theme.mode = m"
              >
                {{ m }}
              </PfButton>
            </div>
          </div>

          <div>
            <div class="text-[12px] font-medium text-slate-500">Currency</div>
            <select
              class="mt-2 w-full rounded-2xl bg-white/70 px-3 py-2 text-[13px] ring-1 ring-black/10"
              :value="settingsStore.settings.currencyCode"
              @change="onCurrencyChange"
            >
              <option value="BDT">BDT (৳)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="INR">INR (₹)</option>
            </select>
          </div>
        </PfCard>
      </div>

      <div class="col-span-12 xl:col-span-8">
        <PfCard padding="md" class="space-y-4">
          <div>
            <div class="text-[12px] font-medium text-slate-500">Data</div>
            <div class="mt-3 flex flex-wrap gap-2">
              <PfButton variant="secondary" @click="settingsStore.exportData()">Export backup (JSON)</PfButton>
              <label class="inline-block cursor-pointer">
                <span class="inline-flex select-none items-center justify-center gap-2 rounded-2xl bg-white/70 px-3 py-2 text-[12px] font-semibold text-slate-900 shadow-sm ring-1 ring-black/5">
                  Import backup
                </span>
                <input type="file" accept=".json" class="hidden" @change="onImport" />
              </label>
            </div>
          </div>

          <div>
            <div class="text-[12px] font-medium text-slate-500">Keyboard shortcuts</div>
            <div class="mt-3 space-y-2 text-[12px] text-slate-600">
              <div class="flex justify-between rounded-2xl bg-white/70 px-3 py-2 ring-1 ring-black/5">
                <span>Command palette</span>
                <kbd class="rounded bg-black/5 px-2 py-0.5 font-mono text-[11px]">Ctrl + K</kbd>
              </div>
              <div class="flex justify-between rounded-2xl bg-white/70 px-3 py-2 ring-1 ring-black/5">
                <span>New transaction</span>
                <kbd class="rounded bg-black/5 px-2 py-0.5 font-mono text-[11px]">Ctrl + N</kbd>
              </div>
              <div class="flex justify-between rounded-2xl bg-white/70 px-3 py-2 ring-1 ring-black/5">
                <span>Go to Dashboard</span>
                <kbd class="rounded bg-black/5 px-2 py-0.5 font-mono text-[11px]">G then D</kbd>
              </div>
            </div>
          </div>
        </PfCard>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useThemeStore } from '../stores/theme'
import { useSettingsStore } from '../stores/settings'
import PfButton from '../components/ui/PfButton.vue'
import PfCard from '../components/ui/PfCard.vue'

const theme = useThemeStore()
const settingsStore = useSettingsStore()

onMounted(() => settingsStore.load())

function onCurrencyChange(e: Event) {
  const code = (e.target as HTMLSelectElement).value
  const symbols: Record<string, string> = { BDT: '৳', USD: '$', EUR: '€', INR: '₹' }
  settingsStore.update({ currencyCode: code, currencySymbol: symbols[code] ?? code })
}

function onImport(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (file) settingsStore.importData(file)
}
</script>
