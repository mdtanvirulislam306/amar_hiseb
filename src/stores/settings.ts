import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as localDb from '../db/localDb'
import type { AppSettings } from '../db/localDb'
import { useToasts } from '../composables/useToasts'

export const useSettingsStore = defineStore('settings', () => {
  const { push } = useToasts()
  const settings = ref<AppSettings>({ currencyCode: 'BDT', currencySymbol: '৳', language: 'en' })

  function load() {
    settings.value = localDb.getSettings()
  }

  function update(patch: Partial<AppSettings>) {
    settings.value = localDb.saveSettings(patch)
    push({ title: 'Settings saved', tone: 'success', timeoutMs: 1800 })
  }

  function exportData() {
    const data = localDb.exportAllData()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `amar-hiseb-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    push({ title: 'Export complete', message: 'Backup downloaded', tone: 'success', timeoutMs: 2200 })
  }

  function importData(file: File) {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string)
        localDb.importAllData(data)
        load()
        push({ title: 'Import complete', message: 'Data restored', tone: 'success', timeoutMs: 2200 })
        window.location.reload()
      } catch {
        push({ title: 'Import failed', message: 'Invalid file', tone: 'danger', timeoutMs: 3000 })
      }
    }
    reader.readAsText(file)
  }

  return { settings, load, update, exportData, importData }
})
