<script setup lang="ts">
import type { NuxtError } from '#app'
defineProps<{ error: NuxtError }>()
const { profile } = useContent()
useSeoMeta({ title:`Page unavailable - ${profile.name}`,robots:'noindex, nofollow' })
function home() { clearError({ redirect:'/' }) }
</script>
<template>
  <UApp><div class="f-shell"><a href="#main-content" class="f-skip">Skip to content</a><FxCursor /><FxHeader /><main id="main-content" class="f-main f-container" tabindex="-1"><p class="f-error-number">{{ error.statusCode }}</p><h1 class="f-page-title">{{ error.statusCode === 404 ? 'Page not found.' : 'This page could not load.' }}</h1><p class="f-lede">{{ error.statusCode === 404 ? 'The page you’re looking for doesn’t exist.' : 'Return home and try opening this page again.' }}</p><button type="button" class="f-button f-error-home" @click="home">Back to home <FxIcon name="arrow" /></button></main><FxFooter /></div></UApp>
</template>
<style scoped>.f-error-number { margin-bottom:16px; color:var(--f-muted); font-size:13px; font-variant-numeric:tabular-nums; }.f-error-home { margin-top:28px; }</style>
