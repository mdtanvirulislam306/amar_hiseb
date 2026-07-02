import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Account, AccountInput } from '../types/accounts'
import * as localDb from '../db/localDb'
import { useToasts } from '../composables/useToasts'

export const useAccountsStore = defineStore('accounts', () => {
  const { push } = useToasts()
  const items = ref<Account[]>([])
  const loading = ref(false)

  const totalBalanceMinor = computed(() => items.value.reduce((s, a) => s + a.currentBalanceMinor, 0))
  const activeAccounts = computed(() => items.value.filter((a) => a.status === 'active'))

  function load() {
    loading.value = true
    items.value = localDb.listAccounts()
    loading.value = false
  }

  function create(input: AccountInput) {
    const acc = localDb.createAccount(input)
    items.value = localDb.listAccounts()
    push({ title: 'Account created', message: acc.name, tone: 'success', timeoutMs: 2200 })
    return acc
  }

  function update(uuid: string, patch: Partial<AccountInput>) {
    const acc = localDb.updateAccount(uuid, patch)
    if (acc) {
      items.value = localDb.listAccounts()
      push({ title: 'Account updated', message: acc.name, tone: 'success', timeoutMs: 2200 })
    }
    return acc
  }

  function archive(uuid: string) {
    const acc = localDb.archiveAccount(uuid)
    if (acc) {
      items.value = localDb.listAccounts()
      push({ title: 'Account archived', message: acc.name, tone: 'neutral', timeoutMs: 2200 })
    }
  }

  function getByUuid(uuid: string) {
    return items.value.find((a) => a.uuid === uuid)
  }

  return { items, loading, totalBalanceMinor, activeAccounts, load, create, update, archive, getByUuid }
})
