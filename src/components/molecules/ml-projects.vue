<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import type { Project } from '~/types/schemas'

const { projects, isLoading = false, isError = false, error = null, showViewAll = true, title = 'Projects', variant = 'compact', featured = false, trackingVariant, expandable = false } = defineProps<{
    projects: Project[]
    isLoading?: boolean
    isError?: boolean
    error?: Error | null
    showViewAll?: boolean
    title?: string
    variant?: 'compact' | 'large'
    featured?: boolean
    trackingVariant?: string
    expandable?: boolean
}>()
const posthog = usePostHog()
const collection = ref<HTMLElement | null>(null)
const expandedId = ref<string | null>(null)
const canExpand = computed(() => expandable && variant === 'compact' && !featured)

watch(() => [canExpand.value, isLoading, isError, projects.map(project => project.id)] as const, () => {
    if (!canExpand.value || isLoading || isError || !projects.some(project => project.id === expandedId.value)) expandedId.value = null
})

function togglePreview(id: string) {
    expandedId.value = expandedId.value === id ? null : id
}

async function closePreview(id: string) {
    if (expandedId.value !== id) return
    expandedId.value = null
    await nextTick()
    if (expandedId.value !== null) return
    // An explicit close returns to its trigger without changing the reader's scroll position.
    const trigger = [...collection.value?.querySelectorAll<HTMLButtonElement>('[data-project-preview-trigger]') ?? []]
        .find(button => button.dataset.projectPreviewTrigger === id)
    trigger?.focus({ preventScroll: true })
}

function onEscape(event: KeyboardEvent) {
    if (!expandedId.value) return
    event.preventDefault()
    event.stopPropagation()
    void closePreview(expandedId.value)
}

function trackViewAllProjects() {
    posthog?.capture('view_all_projects_clicked')
}
</script>

<template>
    <section ref="collection" class="space-y-6" @keydown.esc="onEscape">
        <div v-if="showViewAll" class="section-heading">
            <h2 class="section-title">{{ title }}</h2>
            <AtNavLink v-if="showViewAll && !isLoading && !isError" to="/projects" @click="trackViewAllProjects">View all projects <span aria-hidden="true">↗</span></AtNavLink>
        </div>
        <h2 v-else class="sr-only">{{ title }}</h2>
        <div>
            <MlCollectionState :is-loading="isLoading" :is-error="isError" :error="error" :count="projects.length" label="projects">
                <TransitionGroup name="project-shuffle" tag="div" class="project-grid" :class="{ 'project-grid-featured': featured, 'project-grid-compact': variant === 'compact' && !featured }">
                    <MlProjectCard
                        v-for="(project, index) in projects"
                        :key="project.id"
                        :project="project"
                        :index="index"
                        :variant="variant"
                        :featured="featured && index === 0"
                        :tracking-variant="trackingVariant"
                        :expandable="canExpand"
                        :expanded="expandedId === project.id"
                        @toggle-preview="togglePreview(project.id)"
                        @close-preview="closePreview(project.id)"
                    />
                </TransitionGroup>
            </MlCollectionState>
        </div>
    </section>
</template>

<style scoped>
.project-grid > .project-card { opacity:1; transition:opacity 160ms var(--ease-editorial); }
.project-grid > .project-card:is(.project-shuffle-move,.project-shuffle-enter-active) { transition:transform 280ms var(--ease-editorial),opacity 160ms var(--ease-editorial); }
/* Keyboard focus owns the emphasis while moving between a card's controls. */
.project-grid:has(> .project-card :focus-visible) > .project-card:not(:has(:focus-visible)) { opacity:.5; }
@media (hover:hover) and (pointer:fine) {
    .project-grid:not(:has(:focus-visible)):has(> .project-card:hover) > .project-card:not(:hover) { opacity:.5; }
}
</style>
