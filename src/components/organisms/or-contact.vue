<script setup lang="ts">
import type { Page } from '~/types/page'
const { page } = defineProps<Page>()
const { data: profile, status, error, refresh } = await usePortfolioQuery('profile')
</script>
<template>
    <div class="contact-page">
        <header class="page-intro">
            <h1 class="page-title">{{ page.title }}</h1>
            <p class="page-description">Have something in mind? Send me a note.</p>
        </header>
        <MlContactInfo v-if="profile" :profile="profile" />
        <div v-else class="contact-state" :role="error ? 'alert' : 'status'">
            <p>{{ error ? 'Could not load contact details. Please try again.' : 'Loading contact details…' }}</p>
            <UButton v-if="status !== 'pending'" variant="outline" @click="refresh()">Try again</UButton>
        </div>
    </div>
</template>

<style scoped>
.contact-state {
    display:flex;
    flex-wrap:wrap;
    align-items:center;
    gap:1.5rem;
    padding:2rem;
    background:var(--color-surface);
    color:var(--color-title);
}
</style>
