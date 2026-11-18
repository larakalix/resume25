<script setup lang="ts">
import type { Page } from '~/types/page'
const { page } = defineProps<Page>()
const { data: posts, status, error, refresh } = await usePosts()
</script>
<template>
    <div class="writing-page">
        <header class="page-intro">
            <h1 class="page-title">{{ page.title }}</h1>
            <p class="page-description">Thoughts on frontend development, architecture, and building for the web.</p>
        </header>
        <MlPosts :posts="posts ?? []" :is-loading="status === 'pending'" :is-error="!!error" :error="error" title="Latest articles" />
        <UButton v-if="error" class="retry-button" variant="outline" @click="refresh()">Try again</UButton>
    </div>
</template>

<style scoped>
.retry-button { margin-top:1.5rem; min-height:44px; }
</style>
