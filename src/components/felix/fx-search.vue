<script setup lang="ts">
import type { ArticleSummary, Project } from '~/domain/content/models'
const dialog = useTemplateRef<HTMLDialogElement>('search')
const input = useTemplateRef<HTMLInputElement>('input')
const opener = useTemplateRef<HTMLButtonElement>('opener')
const { config } = useContent()
const text = ref('')
const projects = ref<Project[]>([])
const articles = ref<ArticleSummary[]>([])
const pending = ref(false)
const failed = ref(false)
let loaded = false
let alive = true
const request = useRequestFetch()
const results = computed(() => {
  const candidates = [
    ...config.navItems.map(item => ({ label: item.name, description: 'Page', href: item.path })),
    ...projects.value.map(item => ({ label: item.name, description: 'Project', href: `/projects#project-${item.id}` })),
    ...articles.value.map(item => ({ label: item.title, description: 'Article', href: `/post/${item.slug}` })),
  ]
  const term = text.value.trim().toLowerCase()
  return term ? candidates.filter(item => `${item.label} ${item.description}`.toLowerCase().includes(term)) : candidates.slice(0, 5)
})
async function loadIndex() {
  if (loaded || pending.value) return
  pending.value = true
  failed.value = false
  try {
    const [work, writing] = await Promise.all([request<Project[]>('/api/portfolio/projects'), request<ArticleSummary[]>('/api/portfolio/articles/list')])
    if (!alive) return
    projects.value = work
    articles.value = writing
    loaded = true
  } catch { if (alive) failed.value = true }
  finally { if (alive) pending.value = false }
}
function openSearch() {
  if (dialog.value?.open) return
  text.value = ''
  dialog.value?.showModal()
  input.value?.focus()
  void loadIndex()
}
function closeSearch() { dialog.value?.close() }
function onClose() { opener.value?.focus({ preventScroll: true }) }
function shortcut(event: KeyboardEvent) {
  if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey) || event.altKey || event.isComposing) return
  event.preventDefault()
  if (dialog.value?.open) closeSearch()
  else openSearch()
}
onMounted(() => window.addEventListener('keydown', shortcut))
onBeforeUnmount(() => { alive = false; window.removeEventListener('keydown', shortcut); dialog.value?.close() })
</script>
<template>
  <button ref="opener" class="f-search-open" type="button" aria-label="Search portfolio" data-cursor="Search" @click="openSearch"><kbd>⌘</kbd><kbd>K</kbd></button>
  <dialog ref="search" class="f-search-dialog" aria-labelledby="search-title" @close="onClose" @keydown.esc.prevent.stop="closeSearch" @click="event => { if (event.target === dialog) closeSearch() }">
    <div class="f-search-top"><label id="search-title" for="portfolio-search">Search the portfolio</label><button class="f-search-close" type="button" aria-label="Close search" @click="closeSearch"><FxIcon name="close" /></button></div>
    <input id="portfolio-search" ref="input" v-model="text" type="search" autocomplete="off" placeholder="Projects, articles, pages…">
    <p v-if="pending" class="f-search-status" role="status">Loading projects and articles…</p>
    <p v-if="failed" class="f-search-status" role="status">Pages are available. Projects and articles could not load. <button type="button" class="f-inline-link" @click="loadIndex">Try again</button></p>
    <ul class="f-search-results">
      <li v-for="result in results" :key="result.href"><NuxtLink :to="result.href" @click="closeSearch"><span>{{ result.label }}</span><span>{{ result.description }}</span></NuxtLink></li>
    </ul>
    <p v-if="!pending && !results.length" class="f-search-status" role="status">No matches. Try a project name or “Resume”.</p>
    <p class="f-search-help">Tab to a result · Enter to open · Esc to close</p>
  </dialog>
</template>
<style scoped>
.f-search-open { display:flex; align-items:center; justify-content:center; gap:3px; min-width:44px; height:44px; padding:0 3px; border:0; border-radius:10px; background:transparent; color:var(--f-muted); }
.f-search-open:hover { color:var(--f-ink); background:var(--f-panel); }
kbd { display:grid; place-items:center; width:16px; height:18px; border:1px solid var(--f-line); border-radius:4px; font:400 11px/1 'Geist Variable',sans-serif; box-shadow:0 1px 1px #0000000a; }
.f-search-dialog { width:min(520px,calc(100% - 32px)); max-height:calc(100svh - 48px); margin:12svh auto auto; padding:20px; overflow:auto; border:1px solid var(--f-line); border-radius:16px; background:var(--f-bg); color:var(--f-ink); }
.f-search-dialog::backdrop { background:#00000040; backdrop-filter:blur(3px); }
.f-search-top { display:flex; align-items:center; justify-content:space-between; gap:12px; font-weight:500; }
.f-search-close { display:grid; place-items:center; width:44px; height:44px; margin-right:-10px; border:0; border-radius:8px; background:transparent; color:var(--f-muted); }
.f-search-close:hover { background:var(--f-panel); color:var(--f-ink); }
.f-search-close svg { width:16px; height:16px; }
input { display:block; width:100%; min-height:48px; margin-block:8px 16px; padding:10px 12px; border:1px solid var(--f-line); border-radius:8px; background:var(--f-panel); color:var(--f-ink); font-size:16px; }
.f-search-results a { display:flex; align-items:center; justify-content:space-between; gap:12px; min-height:48px; padding:10px 8px; border-radius:8px; font-size:14px; }
.f-search-results a:hover { background:var(--f-hover); }
.f-search-results a>span+span { color:var(--f-muted); font-size:12px; }
.f-search-help,.f-search-status { margin-top:12px; color:var(--f-muted); font-size:12px; line-height:1.7; }
</style>
