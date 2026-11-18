<script setup lang="ts">
const pointer = useTemplateRef<HTMLElement>('pointer')
const hint = useTemplateRef<HTMLElement>('hint')
const route = useRoute()
const hovered = ref(false)
const paused = ref(true)
const label = ref('')
const interactiveSelector = 'a, button, [role="button"]'
let preference: MediaQueryList | undefined
let observer: MutationObserver | undefined
let tracking = false
let frame = 0
let position: { x: number, y: number } | undefined
let placedPosition: typeof position
let activeTarget: Element | undefined
let hintPending = false
let hintWidth = 0
let hintHeight = 0
let viewportWidth = 0
let viewportHeight = 0

function placeHint() {
    if (!position || !hint.value) return

    const { x, y } = position
    const gap = 16
    const edge = 8
    let left = x + gap
    let top = y + gap
    if (left + hintWidth > viewportWidth - edge) left = x - gap - hintWidth
    if (top + hintHeight > viewportHeight - edge) top = y - gap - hintHeight
    left = Math.max(edge, Math.min(left, viewportWidth - edge - hintWidth))
    top = Math.max(edge, Math.min(top, viewportHeight - edge - hintHeight))
    hint.value.style.transform = `translate3d(${left - x}px, ${top - y}px, 0)`
}

function measureHint() {
    if (!hint.value) return
    hintWidth = hint.value.offsetWidth
    hintHeight = hint.value.offsetHeight
}

function setContext(target?: Element) {
    activeTarget = target
    if (hovered.value !== !!target) hovered.value = !!target

    const nextLabel = target?.getAttribute('data-cursor-label')?.trim() ?? ''
    if (label.value === nextLabel) return
    label.value = nextLabel
    hintWidth = 0
    hintPending = !!nextLabel
    if (hint.value) hint.value.style.visibility = 'hidden'
    if (!nextLabel) return

    // Measure only after changed text has rendered, never on pointer travel.
    void nextTick(() => {
        if (!tracking || !position || !label.value || !hint.value) return
        if (!activeTarget?.isConnected) {
            setContext()
            return
        }
        hintPending = false
        measureHint()
        placeHint()
        hint.value.style.visibility = 'visible'
    })
}

function update() {
    frame = 0
    if (!tracking || !position || !pointer.value) return

    const target = document.elementFromPoint(position.x, position.y)?.closest(interactiveSelector)
    setContext(target?.matches('[disabled], [aria-disabled="true"]') ? undefined : target ?? undefined)

    // Pointer coordinates stay outside Vue; only semantic state changes render.
    if (placedPosition?.x !== position.x || placedPosition?.y !== position.y) {
        pointer.value.style.transform = `translate3d(${position.x}px, ${position.y}px, 0)`
        placedPosition = position
    }
    if (paused.value) paused.value = false
    if (label.value && !hintPending) {
        if (!hintWidth) measureHint()
        placeHint()
    }
}

function refresh() {
    if (tracking && position && !frame) frame = requestAnimationFrame(update)
}

function schedule(event: PointerEvent) {
    if (event.pointerType === 'touch') return
    position = { x: event.clientX, y: event.clientY }
    refresh()
}

function afterClick(event: MouseEvent) {
    if (!event.detail) return
    // Click handlers may change a preview's label or replace its trigger.
    void nextTick(refresh)
}

function resize() {
    viewportWidth = document.documentElement.clientWidth
    viewportHeight = window.innerHeight
    hintWidth = 0
    refresh()
}

function pause() {
    cancelAnimationFrame(frame)
    frame = 0
    position = undefined
    placedPosition = undefined
    setContext()
    if (!paused.value) paused.value = true
}

function sync() {
    window.removeEventListener('pointermove', schedule)
    window.removeEventListener('pointerdown', schedule)
    window.removeEventListener('pointerover', refresh)
    window.removeEventListener('pointerout', refresh)
    window.removeEventListener('click', afterClick, true)
    window.removeEventListener('scroll', refresh, true)
    window.removeEventListener('resize', resize)
    observer?.disconnect()
    pause()
    tracking = !document.hidden && !preference?.matches
    if (tracking) {
        window.addEventListener('pointermove', schedule, { passive: true })
        window.addEventListener('pointerdown', schedule, { passive: true })
        window.addEventListener('pointerover', refresh, { passive: true })
        window.addEventListener('pointerout', refresh, { passive: true })
        window.addEventListener('click', afterClick, { passive: true, capture: true })
        window.addEventListener('scroll', refresh, { passive: true, capture: true })
        window.addEventListener('resize', resize, { passive: true })
        observer?.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['data-cursor-label', 'disabled', 'aria-disabled', 'class'],
        })
        resize()
    }
}

watch(() => route.fullPath, pause)

onMounted(() => {
    preference = window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse), (hover: none)')
    observer = new MutationObserver((records) => {
        if (activeTarget && !activeTarget.isConnected) setContext()
        // Layout can move beneath a stationary pointer. Refresh when a preview
        // mounts or its animation class settles, excluding our own hint updates.
        if (records.some(record => !pointer.value?.contains(record.target))) refresh()
    })
    preference.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    document.addEventListener('pointerleave', pause)
    document.addEventListener('keydown', pause)
    window.addEventListener('blur', pause)
    sync()
})

onUnmounted(() => {
    tracking = false
    window.removeEventListener('pointermove', schedule)
    window.removeEventListener('pointerdown', schedule)
    window.removeEventListener('pointerover', refresh)
    window.removeEventListener('pointerout', refresh)
    window.removeEventListener('click', afterClick, true)
    window.removeEventListener('scroll', refresh, true)
    window.removeEventListener('resize', resize)
    window.removeEventListener('blur', pause)
    document.removeEventListener('visibilitychange', sync)
    document.removeEventListener('pointerleave', pause)
    document.removeEventListener('keydown', pause)
    preference?.removeEventListener('change', sync)
    observer?.disconnect()
    pause()
})
</script>

<template>
    <div
        ref="pointer"
        class="pointer-glow"
        :class="{ 'pointer-glow-hovered': hovered, 'pointer-glow-paused': paused, 'pointer-glow-labeled': label }"
        aria-hidden="true"
    >
        <div class="pointer-glow-surface" />
        <span ref="hint" class="pointer-glow-hint">{{ label }}</span>
    </div>
</template>

<style scoped>
.pointer-glow {
    position: fixed;
    inset: 0 auto auto 0;
    z-index: 50;
    width: 0;
    height: 0;
    pointer-events: none;
    transform: translate3d(-300px, -300px, 0);
}
.pointer-glow-surface {
    width: 200px;
    height: 200px;
    border-radius: 50%;
    background: radial-gradient(circle, #24242455, #24242418 30%, transparent 70%);
    transform: translate(-50%, -50%) scale(1);
    opacity: .65;
    transition: transform 240ms var(--ease-spring), opacity 160ms;
}
.pointer-glow-hovered .pointer-glow-surface {
    transform: translate(-50%, -50%) scale(.1);
    opacity: .9;
}
:global(.dark .pointer-glow-surface) {
    background: radial-gradient(circle, #ffffff70, #ffffff20 30%, transparent 70%);
}
:global(.dark .pointer-glow-hovered .pointer-glow-surface) {
    background: radial-gradient(circle, #ffac7e, #ffac7e55 40%, transparent 70%);
}
.pointer-glow-paused .pointer-glow-surface { opacity: 0; }
.pointer-glow-hint {
    position: absolute;
    inset: 0 auto auto 0;
    width: max-content;
    max-width: calc(100vw - 16px);
    padding: 4px 8px;
    border: 1px solid var(--color-border);
    border-radius: 5px;
    background: var(--color-background);
    color: var(--color-title);
    font: 500 11px/1.5 'Inter Variable', Inter, sans-serif;
    letter-spacing: .01em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    pointer-events: none;
    visibility: hidden;
    opacity: 0;
    transition: opacity 100ms;
}
.pointer-glow-labeled:not(.pointer-glow-paused) .pointer-glow-hint { opacity: 1; }
@media (prefers-reduced-motion: reduce), (pointer: coarse), (hover: none) {
    .pointer-glow { display: none; }
}
</style>
