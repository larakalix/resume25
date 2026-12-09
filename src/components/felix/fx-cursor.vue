<script setup lang="ts">
const pointer = useTemplateRef<HTMLDivElement>('pointer')
const hint = ref('')
const over = ref(false)
const shown = ref(false)
const route = useRoute()
let media: MediaQueryList | undefined
let tick = 0
let point = { x: -200, y: -200 }
let disposed = false
function hide() { shown.value = false; hint.value = ''; over.value = false; cancelAnimationFrame(tick); tick = 0 }
function renderPoint() {
  tick = 0
  if (disposed || !pointer.value || !media?.matches || document.hidden) return
  pointer.value.style.transform = `translate3d(${point.x}px,${point.y}px,0)`
  pointer.value.style.setProperty('--hint-x', point.x > innerWidth - 190 ? '-180px' : '20px')
  pointer.value.style.setProperty('--hint-y', point.y > innerHeight - 60 ? '-40px' : '20px')
  shown.value = true
}
function move(event: PointerEvent) {
  if (!media?.matches || event.pointerType !== 'mouse') return
  point = { x: event.clientX, y: event.clientY }
  const target = event.target instanceof Element ? event.target.closest('a,button,summary,input,[role="button"]') : null
  over.value = !!target && !target.matches(':disabled,[aria-disabled="true"]')
  hint.value = over.value ? target?.getAttribute('data-cursor') ?? '' : ''
  if (!tick) tick = requestAnimationFrame(renderPoint)
}
watch(() => route.fullPath, hide)
onMounted(() => {
  media = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
  window.addEventListener('pointermove', move, { passive:true })
  window.addEventListener('blur', hide)
  window.addEventListener('scroll', hide, { passive:true })
  document.addEventListener('pointerleave', hide)
  document.addEventListener('keydown', hide)
  document.addEventListener('visibilitychange', hide)
  media.addEventListener('change', hide)
})
onBeforeUnmount(() => {
  disposed = true
  hide()
  window.removeEventListener('pointermove', move)
  window.removeEventListener('blur', hide)
  window.removeEventListener('scroll', hide)
  document.removeEventListener('pointerleave', hide)
  document.removeEventListener('keydown', hide)
  document.removeEventListener('visibilitychange', hide)
  media?.removeEventListener('change', hide)
})
</script>
<template><div ref="pointer" class="f-pointer" :data-shown="shown || undefined" :data-over="over || undefined" aria-hidden="true"><span class="f-pointer-aura" /><span v-if="hint" class="f-pointer-label">{{ hint }}</span></div></template>
<style scoped>
.f-pointer { position:fixed; z-index:80; top:0; left:0; width:0; height:0; pointer-events:none; }
.f-pointer-aura { display:block; width:160px; height:160px; border-radius:50%; background:radial-gradient(circle,#d79f7040 0%,#bda8ce1c 36%,transparent 70%); transform:translate(-50%,-50%); opacity:0; transition:transform 220ms var(--f-ease),opacity 140ms; }
.f-pointer[data-shown] .f-pointer-aura { opacity:1; }
.f-pointer[data-over] .f-pointer-aura { background:radial-gradient(circle,#e6ad82 0%,#c6a3ad99 40%,transparent 72%); transform:translate(-50%,-50%) scale(.14); }
.f-pointer-label { position:absolute; left:var(--hint-x,20px); top:var(--hint-y,20px); width:max-content; max-width:160px; padding:4px 8px; border:1px solid var(--f-line); border-radius:6px; background:var(--f-bg); color:var(--f-ink); font-size:11px; line-height:1.5; opacity:0; }
.f-pointer[data-shown] .f-pointer-label { opacity:1; }
:global(.dark .f-pointer-aura) { background:radial-gradient(circle,#f5e4d433,#e7bbd512 36%,transparent 70%); }
:global(.dark .f-pointer[data-over] .f-pointer-aura) { background:radial-gradient(circle,#edc098,#c9a8bd88 40%,transparent 72%); }
@media (prefers-reduced-motion:reduce),(pointer:coarse),(hover:none) { .f-pointer { display:none; } }
</style>
