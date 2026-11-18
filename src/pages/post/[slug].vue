<script setup lang="ts">
import { formatPostDate } from '~/utils/post-date'

const route = useRoute()
const slug = computed(() => typeof route.params.slug === 'string' ? route.params.slug : '')
const { data: articleContent, error } = await usePost(slug)
const post = computed(() => articleContent.value?.article)
const previousPost = computed(() => articleContent.value?.previous)
const nextPost = computed(() => articleContent.value?.next)

if (!post.value) {
    throw createError({ statusCode: error.value?.statusCode ?? 404, statusMessage: error.value?.statusCode === 404 ? 'Article not found' : 'Article could not be loaded' })
}

watch(post, (value) => {
    if (!value) showError({ statusCode: 404, statusMessage: 'Article not found' })
})

const formattedDate = computed(() => {
    if (!post.value?.date) return ''
    return formatPostDate(post.value.date)
})

const posthog = usePostHog()

onMounted(() => {
    posthog?.capture('blog_post_viewed', {
        post_slug: post.value?.slug,
        post_title: post.value?.title,
        post_tags: post.value?.tags,
    })
})

useSeoMeta({
    title: () => `${post.value?.title ?? 'Article'} - Ivan Lara`,
    description: () => post.value?.excerpt ?? '',
    ogTitle: () => `${post.value?.title ?? 'Article'} - Ivan Lara`,
    ogDescription: () => post.value?.excerpt ?? '',
    ogType: 'article',
})

</script>

<template>
    <div class="article-page">
        <MlReadingProgress target-id="article-body" />
        <AtNavLink to="/blog" class="article-back">← Back to blog</AtNavLink>
        <article v-if="post" id="article-body">
            <header class="article-intro">
                <div class="article-meta">
                    <time :datetime="post.date">{{ formattedDate }}</time>
                    <ul class="tag-list" aria-label="Article topics"><li v-for="tag in post.tags" :key="tag"><AtTag :label="tag" /></li></ul>
                </div>
                <h1 class="page-title">{{ post.title }}</h1>
                <p class="article-excerpt">{{ post.excerpt }}</p>
            </header>
            <!-- Authored locally in src/data/posts.ts; never render untrusted HTML here. -->
            <!-- eslint-disable-next-line vue/no-v-html -->
            <div class="article-reading prose dark:prose-invert" v-html="post.content" />
            <nav class="article-adjacent" aria-label="More articles">
                <NuxtLink v-if="previousPost" :to="`/post/${previousPost.slug}`" class="adjacent-article">
                    <span class="adjacent-label">← Newer article</span>
                    <span>{{ previousPost.title }}</span>
                </NuxtLink>
                <NuxtLink v-if="nextPost" :to="`/post/${nextPost.slug}`" class="adjacent-article adjacent-older">
                    <span class="adjacent-label">Older article →</span>
                    <span>{{ nextPost.title }}</span>
                </NuxtLink>
            </nav>
        </article>
    </div>
</template>

<style scoped>
.article-page { padding-top:3rem; }
.article-back { margin-bottom:3rem; }
.article-intro { padding:2rem 0 3.5rem; }
.article-meta { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:1rem; margin-bottom:2.5rem; }
.article-meta time { color:var(--color-paragraph); font-size:.8125rem; font-variant-numeric:tabular-nums; }
.article-meta .tag-list { margin-top:0; }
.article-intro .page-title { max-width:20ch; font-size:clamp(2rem,4.5vw,3rem); line-height:1.08; }
.article-excerpt { max-width:55ch; color:var(--color-paragraph); font-size:clamp(1.1rem,2vw,1.4rem); line-height:1.65; margin-top:2rem; }
.article-reading { width:100%; max-width:65ch; margin:4rem auto; color:var(--color-title); --tw-prose-body:var(--color-title); --tw-prose-headings:var(--color-title); --tw-prose-links:var(--color-accent); --tw-prose-bold:var(--color-title); --tw-prose-code:var(--color-title); --tw-prose-quotes:var(--color-title); --tw-prose-quote-borders:var(--color-border); --tw-prose-counters:var(--color-paragraph); --tw-prose-bullets:var(--color-paragraph); --tw-prose-hr:var(--color-border); --tw-prose-th-borders:var(--color-border); --tw-prose-td-borders:var(--color-border); font-size:1.0625rem; line-height:1.9; }
.article-reading :deep(h2),.article-reading :deep(h3) { font-weight:600; letter-spacing:-.03em; line-height:1.25; }
.article-reading :deep(p) { margin-block:1.1em; }
.article-reading :deep(h2),.article-reading :deep(h3) { margin-top:1.8em; margin-bottom:.65em; }
.article-reading :deep(ul),.article-reading :deep(ol) { padding-left:1.4em; margin-block:1.1em; }
.article-reading :deep(ul) { list-style:disc; }
.article-reading :deep(ol) { list-style:decimal; }
.article-reading :deep(li) { margin-block:.4em; }
.article-reading :deep(a) { text-underline-offset:.2em; }
.article-reading :deep(pre) { background:var(--color-surface); color:var(--color-title); border-radius:0; }
.article-reading :deep(code) { overflow-wrap:anywhere; }
.article-reading :deep(table) { display:block; max-width:100%; overflow-x:auto; }
.article-reading :deep(img) { max-width:100%; height:auto; }
.article-adjacent { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:3rem; padding:2rem; background:var(--color-surface); }
.adjacent-article { display:flex; flex-direction:column; align-items:flex-start; gap:.75rem; min-height:88px; color:var(--color-title); font-size:clamp(1.15rem,2.3vw,1.75rem); letter-spacing:-.03em; line-height:1.35; }
.adjacent-article:hover { color:var(--color-accent); }
.adjacent-label { color:var(--color-paragraph); font-size:.75rem; letter-spacing:0; }
.adjacent-older { grid-column:2; align-items:flex-end; text-align:right; }
@media (max-width:767px) { .article-page { padding-top:1.5rem; } .article-back { margin-bottom:2rem; } .article-intro { padding:1.5rem 0 2.5rem; } .article-meta { margin-bottom:2rem; } .article-reading { margin:2.5rem auto; font-size:1rem; } .article-adjacent { gap:1.5rem; padding:1.5rem; } }
@media (max-width:460px) { .article-adjacent { grid-template-columns:1fr; } .adjacent-older { grid-column:auto; align-items:flex-start; text-align:left; } }
</style>
