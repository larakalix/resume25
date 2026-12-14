<script setup lang="ts">
import type { Project } from '~/domain/content/models'

const { projects, detailed = false, trackingVariant = 'compact' } = defineProps<{
    projects: Project[]
    detailed?: boolean
    trackingVariant?: string
}>()
const posthog = usePostHog()

function trackVisit(project: Project) {
    posthog?.capture('project_link_clicked', {
        project_name: project.name,
        project_url: project.url,
        variant: trackingVariant,
    })
}
function projectSymbol(project: Project) {
    if (project.name === 'Booqself') return 'calendar'
    if (project.name === 'Lemonade CMS') return 'layers'
    if (project.name === 'Isobar Studio') return 'contour'
    return project.tags.some(tag => /cms|blog/i.test(tag)) ? 'document' : 'grid'
}
</script>

<template>
    <div class="f-project-list">
        <ul class="f-project-index" aria-label="Projects" data-focus-list>
            <li v-for="project in projects" :key="project.id">
                <component
                    :is="detailed || project.url ? 'a' : 'div'"
                    :href="detailed ? `#project-${project.id}` : project.url || undefined"
                    :target="!detailed && project.url ? '_blank' : undefined"
                    :rel="!detailed && project.url ? 'noopener noreferrer' : undefined"
                    :data-cursor="detailed ? 'Details' : project.url ? 'Open project' : undefined"
                    class="f-project-row f-reactive-row"
                    @click="!detailed && project.url && trackVisit(project)"
                >
                    <span class="f-project-mark" aria-hidden="true"><FxIcon :name="projectSymbol(project)" /></span>
                    <span class="f-project-copy">
                        <span class="f-project-name">{{ project.name }}</span>
                        <span class="f-project-summary">{{ project.description }}</span>
                        <span class="sr-only">Technologies and topics: {{ project.tags.join(', ') }}</span>
                    </span>
                    <span v-if="project.tags.length" class="f-project-category" aria-hidden="true">{{ project.tags[0] }}</span>
                </component>
            </li>
        </ul>
        <div v-if="detailed" class="f-project-studies">
            <article v-for="project in projects" :id="`project-${project.id}`" :key="project.id" class="f-project-study">
                <header class="f-project-study-head">
                    <h2>{{ project.name }}</h2>
                    <a v-if="project.url" :href="project.url" target="_blank" rel="noopener noreferrer" class="f-text-button" data-cursor="Open project" @click="trackVisit(project)">Visit project <FxIcon name="arrow" /></a>
                </header>
                <p class="f-project-description">{{ project.description }}</p>
                <ul class="f-project-topics" aria-label="Technologies and topics">
                    <li v-for="tag in project.tags" :key="tag">{{ tag }}</li>
                </ul>
                <component :is="project.url ? 'a' : 'div'" :href="project.url || undefined" :target="project.url ? '_blank' : undefined" :rel="project.url ? 'noopener noreferrer' : undefined" :aria-label="project.url ? `Visit ${project.name}` : undefined" :data-cursor="project.url ? 'Open project' : undefined" class="f-project-screenshot" @click="project.url && trackVisit(project)">
                    <NuxtImg :src="project.image" :alt="`${project.name} project screenshot`" width="960" height="600" sizes="100vw sm:640px" format="webp" loading="lazy" decoding="async" />
                </component>
            </article>
        </div>
    </div>
</template>

<style scoped>
.f-project-index { margin:0; padding:0; list-style:none; }
.f-project-index>li+li { border-top:1px solid var(--f-line); }
.f-project-row { text-decoration:none; }
.f-project-mark { display:grid; place-items:center; width:40px; height:40px; border:1px solid var(--f-line); border-radius:11px; background:var(--f-bg); box-shadow:0 1px 1px #0000000d; }
.f-project-mark :deep(svg) { width:18px; height:18px; }
.f-project-copy { display:flex; flex-direction:column; min-width:0; gap:2px; }
.f-project-name { color:var(--f-ink); font-size:15px; font-weight:500; line-height:1.5; letter-spacing:-.01em; }
.f-project-summary { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:var(--f-muted); font-size:14px; line-height:1.6; }
.f-project-row:focus-visible .f-project-summary { white-space:normal; }
.f-project-category { margin-left:10px; color:var(--f-muted); font-size:13px; line-height:1.6; white-space:nowrap; }
.f-project-studies { margin-top:96px; }
.f-project-study { scroll-margin-top:48px; }
.f-project-study+.f-project-study { margin-top:96px; }
.f-project-study-head { display:flex; align-items:center; justify-content:space-between; gap:12px; }
.f-project-study h2 { color:var(--f-ink); font-size:15px; font-weight:500; line-height:1.6; letter-spacing:-.01em; }
.f-project-study-head a { flex-shrink:0; gap:5px; font-size:13px; }
.f-project-study-head a :deep(svg) { width:13px; height:13px; }
.f-project-description { margin-top:12px; color:var(--f-muted); font-size:15px; line-height:1.75; }
.f-project-topics { display:flex; flex-wrap:wrap; gap:4px 12px; margin:16px 0 24px; padding:0; list-style:none; color:var(--f-muted); font-size:13px; line-height:1.6; }
.f-project-topics>li:not(:last-child)::after { content:'·'; margin-left:12px; }
.f-project-screenshot { display:block; overflow:hidden; border:1px solid var(--f-line); border-radius:8px; background:var(--f-panel); }
.f-project-screenshot img { display:block; width:100%; height:auto; aspect-ratio:1.6; object-fit:contain; }
@media (max-width:539px) {
    .f-project-row { grid-template-columns:40px minmax(0,1fr); align-items:start; gap:12px; }
    .f-project-summary { display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; white-space:normal; }
    .f-project-category { display:none; }
    .f-project-study-head { align-items:flex-start; }
    .f-project-study-head h2 { padding-top:10px; }
    .f-project-studies,.f-project-study+.f-project-study { margin-top:72px; }
}
</style>
