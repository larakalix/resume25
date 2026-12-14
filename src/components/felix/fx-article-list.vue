<script setup lang="ts">
import type { ArticleSummary } from '~/domain/content/models'

const { articles, compact = false } = defineProps<{ articles: ArticleSummary[]; compact?: boolean }>()
const posthog = usePostHog()
const fullDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const groups = computed(() => {
    if (compact) return [{ year: '', articles }]
    const years = new Map<string, ArticleSummary[]>()
    for (const article of articles) {
        const year = article.date.slice(0, 4)
        years.set(year, [...(years.get(year) ?? []), article])
    }
    return [...years].map(([year, entries]) => ({ year, articles: entries }))
})

function trackArticle(article: ArticleSummary) {
    posthog?.capture('post_card_clicked', {
        post_slug: article.slug,
        post_title: article.title,
        post_tags: article.tags,
    })
}
</script>

<template>
    <div class="f-article-list" :class="{ 'f-article-list-compact': compact }">
        <section v-for="group in groups" :key="group.year" class="f-article-year" :aria-label="group.year ? `${group.year} articles` : 'Writing'">
            <FxSectionHeading v-if="!compact" :title="group.year" :meta="`${group.articles.length} ${group.articles.length === 1 ? 'article' : 'articles'}`" />
            <ul data-focus-list>
                <li v-for="article in group.articles" :key="article.id">
                    <NuxtLink :to="`/post/${article.slug}`" class="f-article-row f-reactive-row" data-cursor="Read" @click="trackArticle(article)">
                        <span class="f-article-mark" aria-hidden="true"><FxIcon name="document" /></span>
                        <span class="f-article-copy">
                            <span class="f-article-title">{{ article.title }}</span>
                            <span v-if="!compact" class="f-article-excerpt">{{ article.excerpt }}</span>
                            <span class="sr-only">Topics: {{ article.tags.join(', ') }}</span>
                        </span>
                        <time :datetime="article.date" :title="fullDate.format(new Date(article.date))">{{ (compact ? fullDate : shortDate).format(new Date(article.date)) }}</time>
                    </NuxtLink>
                </li>
            </ul>
        </section>
    </div>
</template>

<style scoped>
.f-article-year+.f-article-year { margin-top:72px; }
.f-article-year>ul { margin:0; padding:0; list-style:none; }
.f-article-year>ul>li { border-bottom:1px solid var(--f-line); }
.f-article-year>ul>li:last-child { border-bottom:0; }
.f-article-row { text-decoration:none; }
.f-article-mark { display:grid; place-items:center; width:40px; height:40px; border:1px solid var(--f-line); border-radius:9px; color:var(--f-ink); background:var(--f-bg); }
.f-article-mark :deep(svg) { width:18px; height:18px; }
.f-article-copy { display:flex; flex-direction:column; min-width:0; gap:2px; }
.f-article-title { color:var(--f-ink); font-size:15px; font-weight:500; line-height:1.5; letter-spacing:-.01em; }
.f-article-excerpt { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:var(--f-muted); font-size:14px; line-height:1.6; }
.f-article-row:focus-visible .f-article-excerpt { white-space:normal; }
.f-article-row time { color:var(--f-muted); font-size:13px; line-height:1.6; white-space:nowrap; font-variant-numeric:tabular-nums; }
@media (max-width:539px) {
    .f-article-row { grid-template-columns:40px minmax(0,1fr); align-items:start; gap:3px 12px; }
    .f-article-mark { grid-row:1/3; }
    .f-article-row time { grid-column:2; font-size:12px; }
    .f-article-excerpt { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; white-space:normal; }
}
</style>
