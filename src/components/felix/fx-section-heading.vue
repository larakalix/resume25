<script setup lang="ts">
defineProps<{ title: string; to?: string; action?: string; meta?: string; id?: string }>()
defineEmits<{ action: [] }>()
</script>
<template>
  <div class="f-section-top">
    <h2 :id="id">{{ title }}</h2>
    <span class="f-section-rule" aria-hidden="true" />
    <NuxtLink v-if="to" :to="to" class="f-section-action" @click="$emit('action')">{{ action }} <FxIcon name="arrow" /></NuxtLink>
    <span v-else-if="meta" class="f-section-meta">{{ meta }}</span>
    <slot />
  </div>
</template>
