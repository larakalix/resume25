<script setup lang="ts">
import type { Project } from '~/domain/content/models'

const { projects } = defineProps<{ projects: Project[] }>()
const posthog = usePostHog()

function category(project: Project) {
  const tags = project.tags.map(tag => tag.trim().toLowerCase())
  if (tags.includes('booking')) return 'Booking'
  if (tags.includes('headless cms')) return 'Publishing'
  if (tags.includes('creative tools')) return 'Creative tools'
  return project.tags.find(tag => tag.trim()) || 'Project'
}

function trackVisit(project: Project) {
  if (!project.url) return
  posthog?.capture('project_link_clicked', {
    project_name: project.name,
    project_url: project.url,
    variant: 'studio',
  })
}
</script>

<template>
  <ul class="f-featured-projects" aria-label="Projects" data-focus-list>
    <li v-for="project in projects" :key="project.id">
      <component
        :is="project.url ? 'a' : 'div'"
        :href="project.url || undefined"
        :target="project.url ? '_blank' : undefined"
        :rel="project.url ? 'noopener noreferrer' : undefined"
        :data-cursor="project.url ? 'Open project' : undefined"
        class="f-featured-project"
        @click="trackVisit(project)"
      >
        <span class="f-featured-preview" aria-hidden="true">
          <NuxtImg :src="project.image" alt="" width="320" height="200" sizes="102px sm:160px" format="webp" loading="lazy" decoding="async" />
        </span>
        <span class="f-featured-copy">
          <span class="f-featured-heading">
            <span class="f-featured-name">{{ project.name }}</span>
            <FxIcon v-if="project.url" name="arrow" class="f-featured-arrow" />
          </span>
          <span class="f-featured-category">{{ category(project) }}</span>
          <span class="f-featured-description">{{ project.description }}</span>
          <span class="sr-only">Technologies and topics: {{ project.tags.join(', ') }}<template v-if="project.url">. Opens in a new tab.</template></span>
        </span>
      </component>
    </li>
  </ul>
</template>

<style scoped>
.f-featured-projects { margin:0; padding:0; list-style:none; }
.f-featured-projects>li+li { border-top:1px solid var(--f-line); }
.f-featured-project { display:flex; align-items:center; gap:20px; min-width:0; min-height:148px; margin-inline:-10px; padding:16px 10px; border-radius:10px; color:var(--f-ink); text-decoration:none; }
a.f-featured-project:hover,a.f-featured-project:focus-visible { background:var(--home-hover,var(--f-hover)); }
.f-featured-project:focus-visible { outline-color:var(--home-focus,var(--f-focus)); }
.f-featured-preview { display:block; flex:0 0 176px; width:176px; padding:7px; overflow:hidden; border:1px solid var(--f-line); border-radius:8px; background:var(--f-panel); }
.f-featured-preview :deep(img) { display:block; width:100%; height:auto; aspect-ratio:1.6; object-fit:contain; border:1px solid var(--f-line); border-radius:3px; background:var(--f-bg); transition:transform 220ms var(--f-ease); }
a.f-featured-project:hover .f-featured-preview :deep(img),a.f-featured-project:focus-visible .f-featured-preview :deep(img) { transform:scale(1.02); }
.f-featured-copy { display:flex; flex:1; flex-direction:column; min-width:0; }
.f-featured-heading { display:flex; align-items:center; justify-content:space-between; gap:12px; }
.f-featured-name { color:var(--f-ink); font-size:15px; font-weight:500; line-height:1.5; letter-spacing:-.01em; overflow-wrap:anywhere; }
.f-featured-arrow { flex-shrink:0; width:13px; height:13px; color:var(--f-muted); }
a.f-featured-project:hover .f-featured-name,a.f-featured-project:focus-visible .f-featured-name,a.f-featured-project:hover .f-featured-arrow,a.f-featured-project:focus-visible .f-featured-arrow { color:var(--home-accent,var(--f-ink)); }
.f-featured-category { margin-top:1px; color:var(--home-accent,var(--f-muted)); font-size:12px; line-height:1.5; }
.f-featured-description { margin-top:6px; color:var(--f-muted); font-size:14px; line-height:1.6; overflow-wrap:anywhere; }
@media(max-width:639px) {
  .f-featured-project { align-items:flex-start; gap:14px; min-height:0; padding-block:16px; }
  .f-featured-preview { flex-basis:112px; width:112px; padding:4px; margin-top:3px; }
  .f-featured-heading { gap:8px; }
  .f-featured-description { font-size:13px; line-height:1.6; }
}
@media(prefers-reduced-motion:reduce) {
  .f-featured-preview :deep(img) { transition:none; }
  a.f-featured-project:hover .f-featured-preview :deep(img),a.f-featured-project:focus-visible .f-featured-preview :deep(img) { transform:none; }
}
</style>
