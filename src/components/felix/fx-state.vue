<script setup lang="ts">
defineProps<{ state: 'loading' | 'error' | 'empty'; label: string }>()
defineEmits<{ retry: [] }>()
</script>
<template>
  <div class="f-state" :role="state === 'error' ? 'alert' : 'status'">
    <p>{{ state === 'loading' ? `Loading ${label}…` : state === 'empty' ? `No ${label} to show.` : `${label.charAt(0).toUpperCase() + label.slice(1)} could not load.` }}</p>
    <button v-if="state === 'error'" class="f-button" type="button" @click="$emit('retry')">Try again</button>
  </div>
</template>
<style scoped>
.f-state { padding-block:24px; border-block:1px solid var(--f-line); color:var(--f-muted); font-size:14px; }
.f-state button { margin-top:16px; }
</style>
