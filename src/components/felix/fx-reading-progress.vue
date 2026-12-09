<script setup lang="ts">
const { targetId } = defineProps<{ targetId: string }>()
const indicator = useTemplateRef<HTMLDivElement>('indicator')
let article: HTMLElement | null = null
let resizeObserver: ResizeObserver | undefined
let pending = 0
let active = false

function paintProgress() {
    pending = 0
    if (!active || !article || !indicator.value) return
    const rect = article.getBoundingClientRect()
    const start = rect.top + window.scrollY
    const distance = Math.max(1, rect.height - window.innerHeight)
    const progress = Math.max(0, Math.min(1, (window.scrollY - start) / distance))
    indicator.value.style.transform = `scaleX(${progress})`
}

function requestProgress() {
    if (active && !document.hidden && !pending) pending = requestAnimationFrame(paintProgress)
}

function visibilityChanged() {
    if (document.hidden) {
        cancelAnimationFrame(pending)
        pending = 0
    } else requestProgress()
}

onMounted(() => {
    article = document.getElementById(targetId)
    if (!article) return
    active = true
    window.addEventListener('scroll', requestProgress, { passive: true })
    window.addEventListener('resize', requestProgress, { passive: true })
    document.addEventListener('visibilitychange', visibilityChanged)
    if ('ResizeObserver' in window) {
        resizeObserver = new ResizeObserver(requestProgress)
        resizeObserver.observe(article)
    }
    requestProgress()
})

onBeforeUnmount(() => {
    active = false
    window.removeEventListener('scroll', requestProgress)
    window.removeEventListener('resize', requestProgress)
    document.removeEventListener('visibilitychange', visibilityChanged)
    resizeObserver?.disconnect()
    cancelAnimationFrame(pending)
})
</script>

<template>
    <div ref="indicator" class="essay-progress" aria-hidden="true" />
</template>

<style scoped>
.essay-progress { position:fixed; z-index:70; inset:0 0 auto; height:2px; background:var(--f-focus); transform:scaleX(0); transform-origin:left center; pointer-events:none; }
@media print { .essay-progress { display:none; } }
</style>
