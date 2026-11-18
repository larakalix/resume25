<script setup lang="ts">
import { computed, onMounted, ref, useId } from 'vue'
import type { Project } from '~/domain/content/models'
import { useProjectPreviewMotion } from '~/composables/use-project-preview-motion'

const { project, variant = 'compact', featured = false, index = 0, trackingVariant, expandable = false, expanded = false } = defineProps<{
    project: Project
    index?: number
    variant?: 'compact' | 'large'
    featured?: boolean
    trackingVariant?: string
    expandable?: boolean
    expanded?: boolean
}>()
const emit = defineEmits<{ 'toggle-preview': []; 'close-preview': [] }>()
const posthog = usePostHog()
const hydrated = ref(false)
const previewEnabled = computed(() => hydrated.value && expandable && variant === 'compact')
const previewId = `project-preview-${useId()}`
const { panel, thumbnail, panelVisible, animating, onImageLoad } = useProjectPreviewMotion(() => expanded, () => previewEnabled.value)
onMounted(() => { hydrated.value = true })

function trackProjectClick() {
    posthog?.capture('project_link_clicked', {
        project_name: project.name,
        project_url: project.url,
        variant: trackingVariant ?? variant,
    })
}
</script>

<template>
    <article
        class="project-card"
        :class="{
            'project-card-compact': variant === 'compact',
            'project-card-featured': featured,
            'project-card-expandable': previewEnabled,
            'project-card-is-expanded': previewEnabled && expanded,
            'project-card-preview-animating': animating,
        }"
    >
        <button
            v-if="previewEnabled"
            type="button"
            class="project-preview-trigger"
            :aria-label="`Preview ${project.name}`"
            :aria-expanded="expanded"
            :aria-controls="previewId"
            :data-cursor-label="expanded ? 'Close preview' : 'Preview'"
            :data-project-preview-trigger="project.id"
            @click="emit('toggle-preview')"
        >
            <span ref="thumbnail" class="project-preview-thumbnail">
                <NuxtImg
                    :src="project.image"
                    :alt="`${project.name} project preview`"
                    :width="128"
                    :height="80"
                    sizes="96px lg:128px"
                    loading="lazy"
                    format="webp"
                    decoding="async"
                    class="project-image"
                />
            </span>
            <span class="project-preview-label">{{ expanded ? 'Close preview' : 'Preview' }} <span aria-hidden="true">{{ expanded ? '−' : '+' }}</span></span>
        </button>
        <component
            :is="project.url ? 'a' : 'div'"
            v-else
            :href="project.url || undefined"
            :target="project.url ? '_blank' : undefined"
            :rel="project.url ? 'noopener noreferrer' : undefined"
            :aria-label="project.url ? `Visit ${project.name}` : undefined"
            :data-cursor-label="project.url ? 'Open' : undefined"
            class="project-image-link"
            @click="project.url && trackProjectClick()"
        >
            <NuxtImg
                :src="project.image"
                :alt="`${project.name} project preview`"
                :width="variant === 'compact' ? 128 : 960"
                :height="variant === 'compact' ? 80 : 600"
                :sizes="variant === 'compact' ? '128px' : featured ? '100vw xs:100vw sm:100vw md:100vw lg:1440px' : '100vw xs:100vw sm:100vw md:50vw lg:50vw'"
                :loading="featured && index === 0 ? 'eager' : 'lazy'"
                format="webp"
                decoding="async"
                class="project-image"
            />
        </component>

        <div class="project-card-body">
            <h3 class="card-title">
                <a
                    v-if="project.url"
                    :href="project.url"
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor-label="Open"
                    @click="trackProjectClick"
                >
                    {{ project.name }}
                    <AtMotionArrow v-if="variant === 'large'" />
                </a>
                <template v-else>{{ project.name }}</template>
            </h3>
            <p>{{ project.description }}</p>
            <ul class="tag-list" aria-label="Technologies and topics">
                <li v-for="tag in project.tags" :key="tag">
                    <AtTag :label="tag" />
                </li>
            </ul>
        </div>

        <div
            v-if="previewEnabled && panelVisible"
            :id="previewId"
            ref="panel"
            class="project-preview-panel"
            role="region"
            :aria-label="`${project.name} preview`"
            :aria-hidden="!expanded"
            :inert="!expanded"
        >
            <figure class="project-preview-content">
                <NuxtImg
                    :src="project.image"
                    :alt="`${project.name} project screenshot`"
                    :width="960"
                    :height="600"
                    :placeholder="[128, 80]"
                    sizes="100vw md:50vw lg:560px"
                    loading="eager"
                    format="webp"
                    decoding="async"
                    class="project-preview-image"
                    @load="onImageLoad"
                />
                <figcaption class="project-preview-caption">
                    <p>{{ project.name }} preview</p>
                    <div class="project-preview-actions">
                        <a
                            v-if="project.url"
                            :href="project.url"
                            target="_blank"
                            rel="noopener noreferrer"
                            data-cursor-label="Open"
                            class="project-preview-visit"
                            @click="trackProjectClick"
                        >Visit project <span aria-hidden="true">↗</span></a>
                        <button type="button" class="project-preview-close" @click="emit('close-preview')">Close preview <span aria-hidden="true">−</span></button>
                    </div>
                </figcaption>
            </figure>
        </div>
    </article>
</template>

<style scoped>
.project-card-expandable { column-gap:16px; row-gap:0; }
.project-card-preview-animating { position:relative; z-index:1; }
.project-preview-trigger { display:block; width:128px; padding:0; border:0; background:transparent; color:inherit; text-align:left; }
.project-preview-thumbnail { display:block; overflow:hidden; border-radius:5px; }
.project-preview-label { display:flex; justify-content:space-between; align-items:center; gap:8px; min-height:44px; color:var(--color-accent); font-size:12px; font-weight:500; }
.project-preview-label>span { font-size:16px; }
.project-preview-panel { grid-column:1/-1; min-width:0; }
.project-preview-content { margin:0; padding-top:16px; }
.project-preview-image { position:relative; z-index:1; display:block; width:100%; height:auto; aspect-ratio:1.6; object-fit:contain; object-position:center; border-radius:5px; background:var(--color-surface-muted); transform-origin:top left; }
.project-preview-caption { padding-top:12px; color:var(--color-paragraph); font-size:12px; }
.project-preview-actions { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0 16px; }
.project-preview-visit,.project-preview-close { display:inline-flex; align-items:center; gap:10px; min-height:44px; font-size:13px; font-weight:500; }
.project-preview-visit { color:var(--color-accent); }
.project-preview-close { border:0; padding:0; background:transparent; color:var(--color-paragraph); }
.project-card-preview-animating .project-preview-thumbnail { opacity:0; }
.project-card-preview-animating .project-preview-panel { pointer-events:none; }
@media (hover:hover) and (pointer:fine) {
    .project-preview-trigger:hover .project-preview-label,.project-preview-close:hover { color:var(--color-title); }
}
@media (max-width:1023px) {
    .project-card-expandable { column-gap:12px; }
    .project-preview-trigger { width:96px; }
    .project-card-expandable .project-image { height:60px; }
    .project-preview-label { gap:4px; font-size:11px; }
}
@media (prefers-reduced-motion:reduce) {
    .project-preview-image,.project-preview-caption { transform:none; }
    .project-preview-trigger,.project-preview-close { transition:none; }
}
</style>
