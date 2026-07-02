<template>
  <VueApexCharts :type="type" :height="height" :options="options" :series="series" />
</template>

<script setup lang="ts">
import VueApexCharts from 'vue3-apexcharts'

defineProps<{
  type: 'area' | 'bar' | 'line' | 'donut' | 'pie'
  height: number
  options: any
  series: any
}>()
</script>

