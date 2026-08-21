<script setup lang="ts">
import ItemsTreeGrid from '@/components/ItemsTreeGrid.vue'
</script>

<template>
  <main class="app">
    <h1>Пример отображения в полностью развернутом виде:</h1>
    <ItemsTreeGrid />
  </main>
</template>

<style scoped>
.app {
  padding: 24px;
  max-width: 960px;
  margin: 0 auto;
}

h1 {
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 16px;
}
</style>
