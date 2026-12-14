<script setup lang="ts">
import geistFont from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url'
import type { TransitionProps } from 'vue'
const route = useRoute()
const router = useRouter()
const runtimeConfig = useRuntimeConfig()
const { profile } = useContent()
const reducePageMotion = ref(false)
let pageMotionQuery: MediaQueryList | undefined
const pageTransition = computed<TransitionProps>(() => ({
  name: 'portfolio-page',
  mode: 'out-in',
  css: !reducePageMotion.value,
  // The last content group finishes after 360ms + three 40ms stagger steps.
  duration: reducePageMotion.value ? 0 : { enter:480, leave:100 },
  onBeforeEnter(element) {
    if (!(element instanceof HTMLElement)) return
    // Nuxt calculates hash scrolling before entry finishes; keep anchor geometry stable.
    element.style.setProperty('--page-enter-offset', router.currentRoute.value.hash ? '0px' : '16px')
  },
  onAfterEnter: clearPageOffset,
  onEnterCancelled: clearPageOffset,
}))

function clearPageOffset(element: Element) {
  if (element instanceof HTMLElement) element.style.removeProperty('--page-enter-offset')
}
function syncPageMotion() { reducePageMotion.value = pageMotionQuery?.matches ?? false }
onMounted(() => {
  pageMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  syncPageMotion()
  pageMotionQuery.addEventListener('change', syncPageMotion)
})
onBeforeUnmount(() => pageMotionQuery?.removeEventListener('change', syncPageMotion))

const siteUrl = computed(() => String(runtimeConfig.public.siteUrl).replace(/\/$/, ''))
const canonical = computed(() => siteUrl.value ? new URL(route.path, siteUrl.value).href : undefined)

useSeoMeta({
  ogSiteName: profile.name,
  ogType: 'website',
  ogUrl: () => canonical.value,
  ogImage: () => siteUrl.value ? `${siteUrl.value}/social-preview.png` : '/social-preview.png',
  twitterCard: 'summary_large_image',
  twitterImage: () => siteUrl.value ? `${siteUrl.value}/social-preview.png` : '/social-preview.png',
})
useHead(() => ({ link: [
  { rel: 'preload', as: 'font', type: 'font/woff2', href: geistFont, crossorigin: '' },
  { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
  ...(canonical.value ? [{ rel: 'canonical', href: canonical.value }] : []),
] }))
</script>

<template>
  <NuxtLoadingIndicator />
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage :page-key="route => route.path" :transition="pageTransition" />
  </NuxtLayout>
</template>
