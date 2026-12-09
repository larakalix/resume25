<script setup lang="ts">
import { formatPostDate } from '~/utils/post-date'

const route = useRoute()
const slug = computed(() => typeof route.params.slug === 'string' ? route.params.slug : '')
const { data: published, error } = await usePost(slug)
const article = computed(() => published.value?.article)
const newer = computed(() => published.value?.previous)
const older = computed(() => published.value?.next)
const analytics = usePostHog()

if (!article.value) {
    throw createError({
        statusCode: error.value?.statusCode ?? 404,
        statusMessage: error.value?.statusCode === 404 ? 'Article not found' : 'Article could not be loaded',
    })
}

watch(article, value => {
    if (!value) showError({ statusCode: 404, statusMessage: 'Article not found' })
})

onMounted(() => {
    analytics?.capture('blog_post_viewed', {
        post_slug: article.value?.slug,
        post_title: article.value?.title,
        post_tags: article.value?.tags,
    })
})

useSeoMeta({
    title: () => `${article.value?.title ?? 'Article'} - Ivan Lara`,
    description: () => article.value?.excerpt ?? '',
    ogTitle: () => `${article.value?.title ?? 'Article'} - Ivan Lara`,
    ogDescription: () => article.value?.excerpt ?? '',
    ogType: 'article',
})
</script>

<template>
    <div class="f-article-page">
        <FxReadingProgress target-id="article-body" />
        <NuxtLink to="/blog" class="essay-back f-text-button"><span aria-hidden="true">←</span> Back to blog</NuxtLink>
        <article v-if="article" id="article-body" class="essay">
            <header class="essay-heading">
                <h1>{{ article.title }}</h1>
                <p class="essay-date"><time :datetime="article.date">{{ formatPostDate(article.date) }}</time></p>
                <ul class="essay-topics" aria-label="Article topics">
                    <li v-for="topic in article.tags" :key="topic">{{ topic }}</li>
                </ul>
                <p class="essay-introduction">{{ article.excerpt }}</p>
            </header>
            <!-- Published HTML is authored locally in src/data/posts.ts, never accepted from a visitor. -->
            <!-- eslint-disable-next-line vue/no-v-html -->
            <div class="essay-body" v-html="article.content" />
            <nav v-if="newer || older" class="essay-more" aria-label="More articles">
                <NuxtLink v-if="newer" :to="`/post/${newer.slug}`" class="essay-neighbor">
                    <span class="essay-direction">← Newer article</span>
                    <span>{{ newer.title }}</span>
                </NuxtLink>
                <NuxtLink v-if="older" :to="`/post/${older.slug}`" class="essay-neighbor essay-older">
                    <span class="essay-direction">Older article →</span>
                    <span>{{ older.title }}</span>
                </NuxtLink>
            </nav>
        </article>
    </div>
</template>

<style scoped>
.essay-back { gap:7px; margin-bottom:36px; }
.essay-heading h1 { margin:0; color:var(--f-ink); font-size:18px; font-weight:500; letter-spacing:-.025em; line-height:1.5; }
.essay-date { margin:6px 0 0; color:var(--f-muted); font-size:13px; line-height:1.65; font-variant-numeric:tabular-nums; }
.essay-topics { display:flex; flex-wrap:wrap; gap:4px 12px; margin:8px 0 0; padding:0; list-style:none; color:var(--f-muted); font-size:12px; line-height:1.6; }
.essay-introduction { margin:36px 0 0; color:var(--f-muted); font-size:16px; line-height:1.8; }
.essay-body { margin-top:24px; color:var(--f-muted); font-size:16px; line-height:1.8; overflow-wrap:break-word; }
.essay-body :deep(p) { margin:0 0 24px; }
.essay-body :deep(h2),.essay-body :deep(h3) { margin:40px 0 12px; color:var(--f-ink); font-size:15.5px; font-weight:500; letter-spacing:-.015em; line-height:1.6; }
.essay-body :deep(h4) { color:var(--f-ink); font-size:15px; font-weight:500; }
.essay-body :deep(ul),.essay-body :deep(ol) { margin:20px 0 24px; padding-left:20px; }
.essay-body :deep(ul) { list-style:disc; }
.essay-body :deep(ol) { list-style:decimal; }
.essay-body :deep(li) { margin-block:8px; padding-left:3px; }
.essay-body :deep(strong) { color:var(--f-ink); font-weight:500; }
.essay-body :deep(a) { color:var(--f-ink); text-decoration:underline; text-decoration-color:var(--f-line); text-underline-offset:4px; }
.essay-body :deep(a:hover) { text-decoration-color:currentColor; }
.essay-body :deep(blockquote) { margin:28px 0; padding-left:20px; border-left:2px solid var(--f-line); color:var(--f-ink); }
.essay-body :deep(code) { font-size:.85em; color:var(--f-ink); background:var(--f-panel); padding:2px 4px; border-radius:3px; overflow-wrap:anywhere; }
.essay-body :deep(pre) { margin-block:28px; padding:20px; border:1px solid var(--f-line); border-radius:10px; background:var(--f-panel); overflow:auto; font-size:13px; line-height:1.7; }
.essay-body :deep(pre code) { padding:0; background:transparent; font-size:inherit; }
.essay-body :deep(table) { display:block; max-width:100%; margin-block:24px; border-collapse:collapse; overflow-x:auto; }
.essay-body :deep(th),.essay-body :deep(td) { padding:10px 14px; border-bottom:1px solid var(--f-line); text-align:left; font-size:14px; }
.essay-body :deep(img) { display:block; max-width:100%; height:auto; margin-block:28px; border-radius:10px; }
.essay-more { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:24px; margin-top:48px; padding-block:24px; border-block:1px solid var(--f-line); }
.essay-neighbor { display:flex; flex-direction:column; justify-content:center; gap:5px; min-height:64px; color:var(--f-ink); font-size:15px; font-weight:500; line-height:1.6; }
.essay-direction { color:var(--f-muted); font-size:12px; font-weight:400; }
.essay-older { grid-column:2; text-align:right; align-items:flex-end; }
.essay-neighbor:hover { text-decoration:underline; text-decoration-color:var(--f-line); text-underline-offset:4px; }
@media (max-width:540px) {
    .essay-back { margin-bottom:28px; }
    .essay-introduction { margin-top:28px; }
    .essay-more { grid-template-columns:1fr; gap:16px; }
    .essay-older { grid-column:1; text-align:left; align-items:flex-start; }
}
</style>
