<script setup lang="ts">
import type { Page } from '~/types/page'
import { filterProjects, projectFilters, resolveProjectFilter } from '~/utils/project-filters'
const { page } = defineProps<Page>()
const { data: projects, status, error, refresh } = await useProjects()
const route = useRoute()
const router = useRouter()
const hydrated = ref(false)
onMounted(() => { hydrated.value = true })
const selected = computed(() => hydrated.value ? resolveProjectFilter(route.query.tech) : 'all')
const filtered = computed(() => filterProjects(projects.value ?? [], selected.value))
function selectTechnology(value: string) {
    const query = { ...route.query }
    if (value === 'all') delete query.tech
    else query.tech = value
    void router.push({ path: route.path, query })
}
</script>
<template>
    <div class="work-page">
        <header class="page-intro">
            <h1 class="page-title">{{ page.title }}</h1>
            <p class="page-description">Products, reusable interfaces, and tools built to make complex workflows feel simple.</p>
        </header>
        <div class="work-filters">
            <div class="filter-bar" role="group" aria-label="Filter projects by technology"><UButton v-for="filter in projectFilters" :key="filter.value" :variant="selected === filter.value ? 'solid' : 'ghost'" color="primary" class="filter-button" :aria-pressed="selected === filter.value" @click="selectTechnology(filter.value)">{{ filter.label }}</UButton></div>
            <p role="status" aria-live="polite" aria-atomic="true">{{ filtered.length }} {{ filtered.length === 1 ? 'project' : 'projects' }}</p>
        </div>
        <MlProjects :projects="filtered" :is-loading="status === 'pending'" :is-error="!!error" :error="error" title="All projects" :show-view-all="false" variant="large" />
        <UButton v-if="error" class="retry-button" variant="outline" @click="refresh()">Try again</UButton>
    </div>
</template>

<style scoped>
.work-filters {
    display:flex;
    flex-wrap:wrap;
    align-items:center;
    justify-content:space-between;
    gap:1rem;
    padding:1rem 1.25rem;
    margin-bottom:3.5rem;
    background:var(--color-surface);
}
.filter-bar { display:flex; flex-wrap:wrap; gap:.4rem; }
.filter-button { min-height:44px; padding-inline:1.2rem; border-radius:6px; }
.work-filters > p { color:var(--color-title); font-size:.875rem; font-variant-numeric:tabular-nums; }
.retry-button { margin-top:1.5rem; min-height:44px; }
@media (max-width:600px) {
    .work-filters { padding:1rem; margin-bottom:2.5rem; }
    .filter-button { padding-inline:.8rem; }
}
</style>
