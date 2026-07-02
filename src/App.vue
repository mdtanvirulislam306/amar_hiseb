<template>
  <AppShell>
    <RouterView />
  </AppShell>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterView } from 'vue-router'
import AppShell from './layouts/AppShell.vue'
import { useThemeStore } from './stores/theme'
import { seedIfNeeded } from './db/localDb'

onMounted(() => {
  seedIfNeeded()
  useThemeStore().init()
})
</script>
