<script setup lang="ts">
import type { NavItem } from '~/config/content-config'

const { items } = defineProps<{ items: readonly NavItem[] }>()
const route = useRoute()
const navigation = useTemplateRef<HTMLElement>('navigation')
const hoveredPath = ref<string | null>(null)
const focusedPath = ref<string | null>(null)
const indicatorY = ref(0)
const indicatorVisible = ref(false)
const motionReady = ref(false)

const currentPath = computed(() => {
    const path = route.path.replace(/\/+$/, '') || '/'
    return items.find(item => item.path === path || (item.path === '/blog' && path.startsWith('/post/')))?.path ?? null
})
const indicatedPath = computed(() => focusedPath.value ?? hoveredPath.value ?? currentPath.value)

let observer: ResizeObserver | undefined
let hoverMedia: MediaQueryList | undefined
let frame = 0
let readyFrame = 0
let mounted = false

function measureIndicator() {
    frame = 0
    const nav = navigation.value
    const row = Array.from(nav?.querySelectorAll<HTMLElement>('[data-navigation-path]') ?? [])
        .find(element => element.dataset.navigationPath === indicatedPath.value)

    if (!nav || !row) {
        indicatorVisible.value = false
        return
    }

    indicatorY.value = row.getBoundingClientRect().bottom - nav.getBoundingClientRect().top - 1
    indicatorVisible.value = true
}

function scheduleMeasurement() {
    if (mounted && !frame) frame = requestAnimationFrame(measureIndicator)
}

function observeRows() {
    observer?.disconnect()
    const nav = navigation.value
    if (!nav) return
    observer?.observe(nav)
    nav.querySelectorAll<HTMLElement>('[data-navigation-path]').forEach(row => observer?.observe(row))
}

function handlePointerEnter(path: string, event: PointerEvent) {
    if (hoverMedia?.matches && event.pointerType !== 'touch') hoveredPath.value = path
}

function handleFocusIn(path: string, event: FocusEvent) {
    focusedPath.value = event.target instanceof HTMLElement && event.target.matches(':focus-visible') ? path : null
}

function handleFocusOut(event: FocusEvent) {
    if (event.relatedTarget instanceof Node && navigation.value?.contains(event.relatedTarget)) return
    focusedPath.value = null
    hoveredPath.value = null
}

function handleHoverChange() {
    if (!hoverMedia?.matches) hoveredPath.value = null
}

watch(indicatedPath, scheduleMeasurement, { flush: 'post' })
watch(() => items.map(({ path, name }) => [path, name]), () => {
    if (!items.some(item => item.path === hoveredPath.value)) hoveredPath.value = null
    if (!items.some(item => item.path === focusedPath.value)) focusedPath.value = null
    observeRows()
    scheduleMeasurement()
}, { flush: 'post' })

onMounted(() => {
    mounted = true
    hoverMedia = window.matchMedia('(hover: hover) and (pointer: fine)')
    hoverMedia.addEventListener('change', handleHoverChange)
    window.addEventListener('resize', scheduleMeasurement, { passive: true })
    if ('ResizeObserver' in window) {
        observer = new ResizeObserver(scheduleMeasurement)
        observeRows()
    }
    measureIndicator()
    // Establish the initial route position before enabling interruptible travel.
    readyFrame = requestAnimationFrame(() => {
        readyFrame = requestAnimationFrame(() => { motionReady.value = true })
    })
    document.fonts?.ready.then(scheduleMeasurement)
    document.fonts?.addEventListener('loadingdone', scheduleMeasurement)
})

onBeforeUnmount(() => {
    mounted = false
    observer?.disconnect()
    hoverMedia?.removeEventListener('change', handleHoverChange)
    window.removeEventListener('resize', scheduleMeasurement)
    document.fonts?.removeEventListener('loadingdone', scheduleMeasurement)
    cancelAnimationFrame(frame)
    cancelAnimationFrame(readyFrame)
})
</script>

<template>
    <nav
        ref="navigation"
        class="sidebar-navigation"
        aria-label="Main navigation"
        :data-indicator-ready="indicatorVisible || undefined"
        :data-motion-ready="motionReady || undefined"
        @pointerleave="hoveredPath = null"
        @focusout="handleFocusOut"
    >
        <ul>
            <li
                v-for="item in items"
                :key="item.path"
                :data-navigation-path="item.path"
                @pointerenter="handlePointerEnter(item.path, $event)"
                @focusin="handleFocusIn(item.path, $event)"
            >
                <AtNavLink
                    :to="item.path"
                    class="sidebar-link"
                    :active="currentPath === item.path"
                    :aria-current="currentPath === item.path ? 'page' : undefined"
                >
                    <span class="sidebar-label">{{ item.name }}</span>
                    <Icon name="mdi:arrow-top-right" size="18" class="sidebar-arrow" aria-hidden="true" />
                </AtNavLink>
            </li>
        </ul>
        <span
            class="sidebar-indicator"
            aria-hidden="true"
            :style="{ transform: `translate3d(0, ${indicatorY}px, 0)`, opacity: indicatorVisible ? 1 : 0 }"
        />
    </nav>
</template>

<style scoped>
.sidebar-navigation { position: relative; }
.sidebar-navigation :deep(.sidebar-link) { display: flex; width: 100%; min-height: 48px; padding-block: 8px; border-bottom: 1px solid var(--color-border); touch-action: manipulation; }
.sidebar-navigation :deep(.sidebar-link[aria-current]) { border-bottom-color: var(--color-accent); }
.sidebar-navigation[data-indicator-ready='true'] :deep(.sidebar-link[aria-current]) { border-bottom-color: var(--color-border); }
.sidebar-label, .sidebar-arrow { transition: transform 140ms var(--ease-editorial); }
.sidebar-label { display: inline-block; }
.sidebar-arrow { flex-shrink: 0; width: 18px; height: 18px; }
.sidebar-navigation :deep(.sidebar-link:focus-visible) .sidebar-label { transform: translateX(2px); }
.sidebar-navigation :deep(.sidebar-link:focus-visible) .sidebar-arrow { transform: translate(3px, -3px); }
.sidebar-indicator { position: absolute; top: 0; left: 0; width: 100%; height: 1px; background: var(--color-accent); pointer-events: none; transition: transform 200ms var(--ease-editorial), opacity 120ms var(--ease-editorial); }
.sidebar-navigation:not([data-motion-ready]) .sidebar-indicator { transition: none; }
@media (hover: hover) and (pointer: fine) {
    .sidebar-navigation :deep(.sidebar-link:hover) .sidebar-label { transform: translateX(2px); }
    .sidebar-navigation :deep(.sidebar-link:hover) .sidebar-arrow { transform: translate(3px, -3px); }
}
@media (hover: none), (pointer: coarse) {
    .sidebar-navigation :deep(.sidebar-link:not([aria-current]):hover) { color: inherit; }
}
@media (prefers-reduced-motion: reduce) {
    .sidebar-label, .sidebar-arrow, .sidebar-indicator { transition: none; }
}
</style>
