<script setup lang="ts">
import { filterProjects, projectFilters, resolveProjectFilter } from '~/utils/project-filters'

const page = usePage('projects')
const { data: projects, status, error, refresh } = await usePortfolioQuery('projects')
const route = useRoute()
const router = useRouter()
const hydrated = ref(false)
onMounted(() => { hydrated.value = true })
const selection = computed(() => hydrated.value ? resolveProjectFilter(route.query.tech) : 'all')
const visibleProjects = computed(() => filterProjects(projects.value ?? [], selection.value))

function chooseTechnology(technology: string) {
    const query = { ...route.query }
    if (technology === 'all') delete query.tech
    else query.tech = technology
    void router.push({ path: route.path, query })
}
</script>

<template>
    <div class="f-projects-page">
        <header class="f-page-head">
            <h1 class="f-page-title">{{ page.title }}</h1>
            <p class="f-lede">Products, reusable interfaces and tools. A selection of my work, with the details and a link to each project.</p>
        </header>
        <div class="f-project-filters">
            <div role="group" aria-label="Filter projects by technology" class="f-filter-options">
                <button v-for="filter in projectFilters" :key="filter.value" type="button" :aria-pressed="selection === filter.value" @click="chooseTechnology(filter.value)">{{ filter.label }}</button>
            </div>
            <p v-if="status === 'success'" role="status" aria-live="polite" aria-atomic="true">{{ visibleProjects.length }} {{ visibleProjects.length === 1 ? 'project' : 'projects' }}</p>
        </div>
        <FxState v-if="status === 'pending'" state="loading" label="projects" />
        <FxState v-else-if="error" state="error" label="projects" @retry="refresh()" />
        <FxState v-else-if="!visibleProjects.length" state="empty" label="projects for this technology" />
        <FxProjectList v-else :projects="visibleProjects" detailed tracking-variant="large" />
    </div>
</template>

<style scoped>
.f-project-filters { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:4px 16px; margin-bottom:0; padding-bottom:12px; }
.f-filter-options { display:flex; flex-wrap:wrap; gap:0 8px; margin-left:-8px; }
.f-filter-options button { min-width:44px; min-height:44px; padding:0 8px; border:0; border-radius:5px; background:transparent; color:var(--f-muted); font-size:13px; line-height:1.5; transition:color 160ms,background-color 160ms; }
.f-filter-options button[aria-pressed="true"] { color:var(--f-ink); text-decoration:underline; text-underline-offset:5px; text-decoration-thickness:1px; }
.f-filter-options button:hover { background:var(--f-panel); color:var(--f-ink); }
.f-project-filters>p { color:var(--f-muted); font-size:13px; font-variant-numeric:tabular-nums; }
@media (prefers-reduced-motion:reduce) { .f-filter-options button { transition:none; } }
</style>
