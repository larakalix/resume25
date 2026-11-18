import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

type VisualState = { height: number; image: DOMRect; captionOpacity: string }

/** A bounded card resize keeps the list in flow; the image travels from its thumbnail. */
export function useProjectPreviewMotion(isOpen: () => boolean, isEnabled: () => boolean) {
    const panel = ref<HTMLElement | null>(null)
    const thumbnail = ref<HTMLElement | null>(null)
    const panelVisible = ref(false)
    const animating = ref(false)
    let animations: Animation[] = []
    let revision = 0
    let targetSize: { width: number; height: number } | undefined
    let motionPreference: MediaQueryList | undefined
    let mounted = false
    let listening = false

    function cancelAnimations() {
        for (const animation of animations) animation.cancel()
        animations = []
        targetSize = undefined
        animating.value = false
    }

    function settle() {
        revision++
        cancelAnimations()
        panelVisible.value = isEnabled() && isOpen()
    }

    function onImageLoad() {
        // The reserved screenshot ratio normally keeps the target unchanged as it loads.
        const content = panel.value?.querySelector<HTMLElement>('.project-preview-content')
        if (!content || !targetSize) return
        const bounds = content.getBoundingClientRect()
        if (Math.abs(bounds.width - targetSize.width) > 1 || Math.abs(bounds.height - targetSize.height) > 1) settle()
    }

    function captureVisualState(): VisualState | undefined {
        const image = panel.value?.querySelector<HTMLElement>('.project-preview-image')
        const caption = panel.value?.querySelector<HTMLElement>('.project-preview-caption')
        if (!panel.value || !image || !animations.length) return
        return {
            height: panel.value.getBoundingClientRect().height,
            image: image.getBoundingClientRect(),
            captionOpacity: caption ? getComputedStyle(caption).opacity : '1',
        }
    }

    function transformBetween(from: DOMRect, to: DOMRect) {
        return `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width}, ${to.height / from.height})`
    }

    async function transition(open: boolean, enabled: boolean) {
        const currentRevision = ++revision
        // Read the current visual box before cancelling, so a reversal starts where it is.
        const previous = captureVisualState()
        cancelAnimations()
        if (!enabled) {
            panelVisible.value = false
            return
        }
        if (!open && !panelVisible.value) return
        panelVisible.value = true
        await nextTick()
        if (currentRevision !== revision) return

        const element = panel.value
        const image = element?.querySelector<HTMLElement>('.project-preview-image')
        const caption = element?.querySelector<HTMLElement>('.project-preview-caption')
        const origin = thumbnail.value?.getBoundingClientRect()
        if (!element || !image || !origin || !element.animate || motionPreference?.matches || document.hidden) {
            panelVisible.value = open
            return
        }

        const targetImage = image.getBoundingClientRect()
        const height = element.getBoundingClientRect().height
        if (!height || !targetImage.width || !targetImage.height || !origin.width || !origin.height) {
            panelVisible.value = open
            return
        }
        const startHeight = previous?.height ?? (open ? 0 : height)
        const endHeight = open ? height : 0
        const startImage = previous?.image ?? (open ? origin : targetImage)
        const duration = open ? 300 : 200
        const options: KeyframeAnimationOptions = { duration, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' }
        targetSize = { width: element.getBoundingClientRect().width, height }
        animating.value = true
        animations = [
            element.animate([{ height: `${startHeight}px` }, { height: `${endHeight}px` }], options),
            image.animate([
                { transform: transformBetween(targetImage, startImage) },
                { transform: open ? 'none' : transformBetween(targetImage, origin) },
            ], options),
        ]
        if (caption) {
            animations.push(caption.animate([
                { opacity: previous?.captionOpacity ?? (open ? '0' : '1'), transform: `translateY(${startHeight - height}px)` },
                { opacity: open ? '1' : '0', transform: `translateY(${endHeight - height}px)` },
            ], options))
        }
        // Cancellation rejects finished; only the latest transition may hide the panel.
        await Promise.allSettled(animations.map(animation => animation.finished))
        if (currentRevision !== revision) return
        cancelAnimations()
        panelVisible.value = open
    }

    watch([isOpen, isEnabled], ([open, enabled]) => {
        syncListeners(enabled)
        void transition(open, enabled)
    }, { flush: 'post' })

    function onVisibilityChange() {
        if (document.hidden) settle()
    }
    function syncListeners(enabled: boolean) {
        if (!mounted || listening === enabled) return
        listening = enabled
        if (enabled) {
            motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
            motionPreference.addEventListener('change', settle)
            window.addEventListener('resize', settle, { passive: true })
            document.addEventListener('visibilitychange', onVisibilityChange)
        }
        else {
            motionPreference?.removeEventListener('change', settle)
            window.removeEventListener('resize', settle)
            document.removeEventListener('visibilitychange', onVisibilityChange)
        }
    }
    onMounted(() => {
        mounted = true
        syncListeners(isEnabled())
    })
    onBeforeUnmount(() => {
        revision++
        cancelAnimations()
        syncListeners(false)
    })

    return { panel, thumbnail, panelVisible, animating, settle, onImageLoad }
}
