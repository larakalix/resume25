import { nextTick, onBeforeUnmount, onMounted, type Ref } from 'vue'

// One home collection, the first below-fold gallery row, and two writing cards.
const revealTargets = [
    '.peach-projects',
    '.work-page .project-grid > .project-card:nth-child(4)',
    '.work-page .project-grid > .project-card:nth-child(5)',
    '.work-page .project-grid > .project-card:nth-child(6)',
    '.work-page .project-grid > .project-card:nth-child(7)',
    '.work-page .project-grid > .project-card:nth-child(8)',
    '.work-page .project-grid > .project-card:nth-child(9)',
    '.writing-page .article-list > .article-card:nth-child(2)',
    '.writing-page .article-list > .article-card:nth-child(3)',
].join(', ')

/** Visible by default; a few below-fold moments receive one small arrival. */
export function useScrollReveals(root: Ref<HTMLElement | null>) {
    const settled = new WeakSet<HTMLElement>()
    const pending = new Set<HTMLElement>()
    const animations = new Map<HTMLElement, Animation>()
    let intersection: IntersectionObserver | undefined
    let mutations: MutationObserver | undefined
    let preference: MediaQueryList | undefined
    let frame: number | undefined
    let revision = 0
    let mounted = false
    let paused = false

    function settle(element: HTMLElement) {
        settled.add(element)
        pending.delete(element)
        intersection?.unobserve(element)
        animations.get(element)?.cancel()
        animations.delete(element)
    }

    function settleAll() {
        revision++
        if (frame !== undefined) window.cancelAnimationFrame(frame)
        frame = undefined
        for (const element of pending) settle(element)
        for (const element of animations.keys()) settle(element)
        intersection?.disconnect()
    }

    function hasFocus(element: HTMLElement) {
        return !!document.activeElement && element.contains(document.activeElement)
    }

    function onIntersections(entries: IntersectionObserverEntry[]) {
        if (!mounted || paused || preference?.matches || document.hidden) {
            settleAll()
            return
        }
        for (const entry of entries) {
            const element = entry.target as HTMLElement
            if (!pending.has(element)) continue
            const bounds = element.getBoundingClientRect()
            if (!root.value?.contains(element) || bounds.bottom <= 0) {
                settle(element)
                continue
            }
            if (!entry.isIntersecting) continue
            settle(element)
            // A history restoration, upward scroll, or keyboard jump stays immediate.
            if (bounds.top < 0 || bounds.top >= window.innerHeight || hasFocus(element)) continue
            try {
                // Independent translate preserves the grid's FLIP transform and hover opacity.
                const animation = element.animate([{ translate: '0 8px' }, { translate: '0 0px' }], {
                    duration: 380,
                    easing: 'cubic-bezier(.22,1,.36,1)',
                })
                animations.set(element, animation)
                void animation.finished.then(() => {
                    if (animations.get(element) === animation) settle(element)
                }, () => { /* Cancellation already restores the visible default. */ })
            }
            catch { /* Unsupported animation features leave the content in place. */ }
        }
    }

    function scan() {
        if (!mounted || paused || !root.value) return
        const targets = [...root.value.querySelectorAll<HTMLElement>(revealTargets)]
        for (const element of pending) {
            if (!targets.includes(element)) settle(element)
        }
        for (const element of animations.keys()) {
            if (!targets.includes(element) || !root.value.contains(element)) settle(element)
        }
        if (preference?.matches || document.hidden || !window.IntersectionObserver) {
            settleAll()
            targets.forEach(element => settled.add(element))
            return
        }
        intersection ??= new window.IntersectionObserver(onIntersections, { rootMargin: '0px 0px -8% 0px', threshold: 0 })
        let budget = Math.max(0, 3 - pending.size - animations.size)
        for (const element of targets) {
            if (settled.has(element) || pending.has(element)) continue
            const bounds = element.getBoundingClientRect()
            // Includes everything above the viewport on browser Back, not just visible content.
            if (bounds.top < window.innerHeight || !bounds.width || !bounds.height || !element.animate || hasFocus(element)) {
                settled.add(element)
                continue
            }
            if (!budget) {
                // Never replenish the next row after an earlier arrival has finished.
                settled.add(element)
                continue
            }
            budget--
            pending.add(element)
            intersection.observe(element)
        }
    }

    async function scheduleScan() {
        if (!mounted || paused) return
        const current = ++revision
        if (frame !== undefined) window.cancelAnimationFrame(frame)
        await nextTick()
        if (!mounted || paused || current !== revision) return
        // Nuxt restores scroll on a frame after resolving the page/leave hooks.
        frame = window.requestAnimationFrame(() => {
            frame = window.requestAnimationFrame(() => {
                frame = undefined
                if (current === revision) scan()
            })
        })
    }

    function pause() {
        paused = true
        if (!mounted) return
        settleAll()
        mutations?.disconnect()
    }

    function resume() {
        paused = false
        if (!mounted || !root.value) return
        // Only structure changes matter; WAAPI and hover class/style changes cannot loop this observer.
        mutations?.observe(root.value, { childList: true, subtree: true })
        void scheduleScan()
    }

    function onFocus(event: FocusEvent) {
        const target = event.target as Node | null
        if (!target) return
        for (const element of pending) if (element.contains(target)) settle(element)
        for (const element of animations.keys()) if (element.contains(target)) settle(element)
    }

    function onPreferenceOrVisibility() {
        if (preference?.matches || document.hidden) settleAll()
        void scheduleScan()
    }

    onMounted(() => {
        mounted = true
        preference = window.matchMedia?.('(prefers-reduced-motion: reduce)')
        preference?.addEventListener('change', onPreferenceOrVisibility)
        document.addEventListener('visibilitychange', onPreferenceOrVisibility)
        document.addEventListener('focusin', onFocus)
        if (window.MutationObserver) mutations = new window.MutationObserver(() => { void scheduleScan() })
        if (!paused) resume()
    })

    onBeforeUnmount(() => {
        mounted = false
        settleAll()
        mutations?.disconnect()
        preference?.removeEventListener('change', onPreferenceOrVisibility)
        document.removeEventListener('visibilitychange', onPreferenceOrVisibility)
        document.removeEventListener('focusin', onFocus)
    })

    return { pause, resume }
}
