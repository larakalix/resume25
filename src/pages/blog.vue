<script setup lang="ts">
const page = usePage('blog')
const { data: articles, status, error, refresh } = await usePortfolioQuery('articles')
</script>

<template>
    <div class="f-blog-page">
        <header class="f-page-head">
            <h1 class="f-page-title">{{ page.title }}</h1>
            <p class="f-lede">Notes on frontend development, software architecture and building for the web.</p>
        </header>
        <FxState v-if="status === 'pending'" state="loading" label="articles" />
        <FxState v-else-if="error" state="error" label="articles" @retry="refresh()" />
        <FxState v-else-if="!articles?.length" state="empty" label="published articles" />
        <FxArticleList v-else :articles="articles" />
    </div>
</template>
