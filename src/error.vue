<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{ error: NuxtError }>()
useSeoMeta({ title: 'Page unavailable - Ivan Lara', robots: 'noindex, nofollow' })
function goHome() {
    clearError({ redirect: '/' })
}
</script>

<template>
    <UApp>
        <main class="site-shell error-page">
            <p class="wordmark">Ivan Lara.</p>
            <h1 class="page-title">{{ error.statusCode === 404 ? 'Page not found.' : 'Something went wrong.' }}</h1>
            <p class="page-description">{{ error.statusCode === 404 ? 'The page you’re looking for doesn’t exist.' : 'Please try again in a moment.' }}</p>
            <UButton color="neutral" variant="outline" @click="goHome">Back to home</UButton>
        </main>
    </UApp>
</template>

<style scoped>
.error-page { min-height:100svh; display:flex; flex-direction:column; justify-content:center; align-items:flex-start; gap:28px; padding-block:48px; }
.error-page .wordmark { margin-bottom:32px; }
.error-page .page-description { margin-top:0; }
</style>
