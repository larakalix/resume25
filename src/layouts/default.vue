<script setup lang="ts">
const revealRoot = ref<HTMLElement | null>(null)
const { pause, resume } = useScrollReveals(revealRoot)
const nuxtApp = useNuxtApp()
const router = useRouter()
let pageReady = true
let transitionReady = true
const stopNavigation = router.beforeEach((to, from) => {
    transitionReady = to.path === from.path || to.meta.pageTransition === false
    if (to.path !== from.path) {
        pageReady = false
        pause()
    }
})
const stopFailure = router.afterEach((_to, _from, failure) => {
    if (failure) {
        pageReady = transitionReady = true
        resume()
    }
})
function resumeWhenReady() {
    if (pageReady && transitionReady) resume()
}
const stopStart = nuxtApp.hook('page:start', () => { pageReady = false; pause() })
const stopFinish = nuxtApp.hook('page:finish', () => { pageReady = true; resumeWhenReady() })
const stopTransition = nuxtApp.hook('page:transition:finish', () => { transitionReady = true; resumeWhenReady() })
onBeforeUnmount(() => {
    stopNavigation()
    stopFailure()
    stopStart()
    stopFinish()
    stopTransition()
})
</script>

<template>
    <UApp>
        <a href="#main-content" class="skip-link">Skip to content</a>
        <AtPointerGlow />
        <div class="site-shell">
            <MlNavbar />
            <main id="main-content" ref="revealRoot" class="site-main" tabindex="-1">
                <slot />
            </main>
            <MlFooter />
        </div>
    </UApp>
</template>
