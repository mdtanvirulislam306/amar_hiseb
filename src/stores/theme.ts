import { defineStore } from 'pinia'
import { computed, watchEffect } from 'vue'
import { useLocalStorage, usePreferredDark } from '@vueuse/core'

export type ThemeMode = 'light' | 'dark' | 'system'

export const useThemeStore = defineStore('theme', () => {
  const mode = useLocalStorage<ThemeMode>('pfms.themeMode', 'system')
  const preferredDark = usePreferredDark()

  const effective = computed<'light' | 'dark'>(() => {
    if (mode.value === 'system') return preferredDark.value ? 'dark' : 'light'
    return mode.value
  })

  function applyToDocument() {
    const root = document.documentElement
    root.classList.toggle('dark', effective.value === 'dark')
  }

  function init() {
    watchEffect(() => {
      void mode.value
      void preferredDark.value
      applyToDocument()
    })
  }

  return { mode, effective, init }
})

