<script setup lang="ts">
import { formatResumeDate } from '~/utils/resume-date'

const { data, error } = await usePortfolioQuery('resume')
if (!data.value) throw createError({ statusCode: error.value?.statusCode ?? 503, statusMessage: 'Resume could not be loaded' })
const document = data.value
const person = document.profile
const entries = document.experience.map(entry => ({
    ...entry,
    visible: entry.highlights.filter(highlight => highlight.featured),
    extra: entry.highlights.filter(highlight => !highlight.featured),
}))
const openEntries = ref<Record<string, boolean>>({})
const expandable = entries.filter(entry => entry.extra.length)
const expanded = computed(() => expandable.length > 0 && expandable.every(entry => openEntries.value[entry.id]))

function setAllDetails() {
    const next = !expanded.value
    openEntries.value = Object.fromEntries(expandable.map(entry => [entry.id, next]))
}

function rememberDetails(id: string, event: Event) {
    const element = event.currentTarget
    if (element instanceof HTMLDetailsElement) openEntries.value[id] = element.open
}

function printDocument() {
    window.print()
}

useSeoMeta({
    title: `${person.name} - Resume`,
    description: person.summary,
    ogTitle: `${person.name} - Resume`,
    ogDescription: person.summary,
})
</script>

<template>
    <article class="cv-document">
        <header class="f-page-head">
            <h1 class="f-page-title">Resume</h1>
            <p class="f-lede">{{ person.summary }}</p>
            <div class="cv-downloads">
                <a class="f-button" :href="document.downloads.pdf" download="ivan-lara-resume.pdf"><FxIcon name="download" />Download PDF</a>
                <a class="f-text-button" :href="document.downloads.text" download="ivan-lara-resume.txt">Download text resume</a>
                <button class="f-text-button" type="button" @click="printDocument">Print</button>
            </div>
            <div class="cv-person">
                <p>{{ person.name }} <span aria-hidden="true">·</span> {{ person.headline }}</p>
                <p>{{ person.location }}<span v-if="person.openToRelocate"> · Open to relocate</span></p>
                <ul class="cv-address" aria-label="Contact details" data-focus-list>
                    <li><a :href="`mailto:${person.email}`">{{ person.email }}</a></li>
                    <li><a :href="person.phoneHref">{{ person.phone }}</a></li>
                    <li v-for="link in person.links" :key="link.url"><a :href="link.url">{{ link.label }} <FxIcon name="arrow" /></a></li>
                </ul>
            </div>
        </header>

        <nav class="cv-jump" aria-label="Resume sections">
            <a href="#experience-title">Experience</a>
            <a href="#skills-title">Skills</a>
            <a href="#education-title">Education</a>
            <a href="#certification-title">Certification</a>
            <a href="#languages-title">Languages</a>
        </nav>

        <section class="cv-section" aria-labelledby="experience-title">
            <div class="cv-section-top">
                <FxSectionHeading id="experience-title" title="Experience" />
                <button v-if="expandable.length" class="f-text-button cv-expand" type="button" :aria-expanded="expanded" @click="setAllDetails">{{ expanded ? 'Collapse all' : 'Expand all' }} <span aria-hidden="true">{{ expanded ? '−' : '+' }}</span></button>
            </div>
            <div class="cv-timeline" data-focus-list>
                <section v-for="entry in entries" :key="entry.id" class="cv-entry" :aria-labelledby="`role-${entry.id}`">
                    <span class="cv-emblem"><FxIcon name="briefcase" /></span>
                    <div class="cv-entry-body">
                        <header>
                            <div class="cv-entry-heading">
                                <h3 :id="`role-${entry.id}`">{{ entry.company }}</h3>
                                <p class="cv-dates"><time :datetime="entry.startDate">{{ formatResumeDate(entry.startDate) }}</time><span aria-hidden="true">—</span><time v-if="entry.endDate" :datetime="entry.endDate">{{ formatResumeDate(entry.endDate) }}</time><span v-else>Present</span></p>
                            </div>
                            <p class="cv-role">{{ entry.role }}</p>
                            <p class="cv-location">{{ entry.location }}<span v-if="entry.remote"> · Remote</span></p>
                        </header>
                        <ul class="cv-highlights">
                            <li v-for="highlight in entry.visible" :key="highlight.id">{{ highlight.text }}</li>
                        </ul>
                        <details v-if="entry.extra.length" class="cv-more" :open="openEntries[entry.id]" @toggle="rememberDetails(entry.id, $event)">
                            <summary :aria-label="`${openEntries[entry.id] ? 'Hide' : 'Show'} more about ${entry.company}`"><span>{{ openEntries[entry.id] ? 'Show less' : `Show ${entry.extra.length} more details` }}</span></summary>
                            <ul class="cv-highlights cv-extra">
                                <li v-for="highlight in entry.extra" :key="highlight.id">{{ highlight.text }}</li>
                            </ul>
                        </details>
                        <ul class="cv-highlights cv-print-extra">
                            <li v-for="highlight in entry.extra" :key="highlight.id">{{ highlight.text }}</li>
                        </ul>
                        <p class="cv-stack"><span>Technologies</span> {{ entry.technologies.join(' · ') }}</p>
                    </div>
                </section>
            </div>
        </section>

        <section class="cv-section" aria-labelledby="skills-title">
            <FxSectionHeading id="skills-title" title="Skills" />
            <dl class="cv-skills">
                <div v-for="group in document.skillGroups" :key="group.id"><dt>{{ group.label }}</dt><dd>{{ group.items.join(' · ') }}</dd></div>
            </dl>
        </section>

        <section class="cv-section" aria-labelledby="education-title">
            <FxSectionHeading id="education-title" title="Education" />
            <div v-for="item in document.education" :key="item.id" class="cv-qualification">
                <div class="cv-qualification-heading"><h3>{{ item.institution }}</h3><time :datetime="item.date">{{ formatResumeDate(item.date) }}</time></div>
                <p>{{ item.qualification }}</p>
                <p class="cv-location">{{ item.status }}</p>
            </div>
        </section>

        <section class="cv-section" aria-labelledby="certification-title">
            <FxSectionHeading id="certification-title" title="Certification" />
            <div v-for="item in document.certifications" :key="item.id" class="cv-qualification">
                <div class="cv-qualification-heading"><h3>{{ item.issuer }}</h3><time :datetime="item.date">{{ formatResumeDate(item.date) }}</time></div>
                <p>{{ item.name }}</p>
            </div>
        </section>

        <section class="cv-section" aria-labelledby="languages-title">
            <FxSectionHeading id="languages-title" title="Languages" />
            <dl class="cv-skills">
                <div v-for="language in document.languages" :key="language.name"><dt>{{ language.name }}</dt><dd>{{ language.proficiency }}</dd></div>
            </dl>
        </section>
    </article>
</template>

<style scoped>
.cv-downloads { display:flex; flex-wrap:wrap; align-items:center; gap:4px 16px; margin-top:22px; }
.cv-downloads :is(a,button) { font-size:13px; }
.cv-downloads :deep(svg) { width:15px; height:15px; }
.cv-person { margin-top:20px; color:var(--f-muted); font-size:13px; line-height:1.7; }
.cv-person > p:first-child { color:var(--f-ink); }
.cv-address { display:flex; flex-wrap:wrap; gap:0 20px; list-style:none; padding:0; margin:3px 0 0; }
.cv-address a { display:inline-flex; align-items:center; gap:4px; min-height:44px; }
.cv-address :deep(svg) { width:12px; height:12px; }
.cv-jump { display:flex; flex-wrap:wrap; gap:0 20px; border-block:1px solid var(--f-line); }
.cv-jump a { display:flex; align-items:center; min-height:44px; color:var(--f-muted); font-size:13px; }
.cv-address a:hover,.cv-jump a:hover { color:var(--f-ink); }
.cv-section { margin-top:80px; }
.cv-section-top { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:12px; align-items:center; margin-bottom:22px; }
.cv-expand { gap:6px; min-height:44px; padding-inline:4px; font-size:13px; white-space:nowrap; }
.cv-entry { position:relative; display:grid; grid-template-columns:40px minmax(0,1fr); gap:16px; padding-bottom:32px; }
.cv-entry:not(:last-child)::before { content:""; position:absolute; left:20px; top:48px; bottom:8px; width:1px; background:var(--f-line); }
.cv-emblem { display:grid; place-items:center; width:40px; height:40px; border:1px solid var(--f-line); border-radius:9px; background:var(--f-bg); }
.cv-emblem :deep(svg) { width:17px; height:17px; }
.cv-entry-body { min-width:0; }
.cv-entry-heading,.cv-qualification-heading { display:flex; justify-content:space-between; align-items:baseline; flex-wrap:wrap; gap:4px 16px; }
.cv-entry-heading h3,.cv-qualification h3 { margin:0; color:var(--f-ink); font-size:15px; font-weight:500; line-height:1.6; letter-spacing:-.01em; }
.cv-dates { display:flex; flex-wrap:wrap; align-items:center; gap:5px; margin:0; color:var(--f-muted); font-size:13px; line-height:1.6; font-variant-numeric:tabular-nums; }
.cv-role { margin:3px 0 0; color:var(--f-ink); font-size:14px; line-height:1.6; }
.cv-location { margin:3px 0 0; color:var(--f-muted); font-size:13px; line-height:1.7; }
.cv-highlights { display:grid; gap:8px; list-style:disc; padding-left:16px; margin:20px 0 0; color:var(--f-muted); }
.cv-highlights li { padding-left:2px; font-size:14px; line-height:1.8; }
.cv-more { margin-top:8px; }
.cv-more summary { display:flex; align-items:center; gap:8px; width:fit-content; min-height:44px; color:var(--f-ink); font-size:13px; cursor:pointer; list-style:none; }
.cv-more summary::-webkit-details-marker { display:none; }
.cv-more summary::after { content:"+"; }
.cv-more[open] summary::after { content:"−"; }
.cv-more summary:hover { text-decoration:underline; text-underline-offset:4px; }
.cv-extra { margin-top:4px; margin-bottom:8px; }
.cv-print-extra { display:none; }
.cv-stack { margin:16px 0 0; color:var(--f-muted); font-size:13px; line-height:1.8; }
.cv-stack > span { margin-right:5px; color:var(--f-ink); font-weight:500; }
.cv-skills { margin-top:20px; }
.cv-skills > div { display:grid; grid-template-columns:140px minmax(0,1fr); gap:20px; padding-block:13px; border-bottom:1px solid var(--f-line); }
.cv-skills dt { color:var(--f-ink); font-size:14px; font-weight:500; line-height:1.8; }
.cv-skills dd { margin:0; color:var(--f-muted); font-size:14px; line-height:1.8; }
.cv-qualification { margin-top:24px; }
.cv-qualification-heading time { color:var(--f-muted); font-size:13px; font-variant-numeric:tabular-nums; }
.cv-qualification > p:not(.cv-location) { margin:4px 0 0; color:var(--f-muted); font-size:14px; line-height:1.8; }
#experience-title,#skills-title,#education-title,#certification-title,#languages-title,[id^="role-"] { scroll-margin-top:32px; }
@media (max-width:540px) {
    .cv-section { margin-top:56px; }
    .cv-jump { column-gap:16px; }
    .cv-downloads { gap:4px 12px; }
    .cv-entry { grid-template-columns:32px minmax(0,1fr); gap:12px; }
    .cv-emblem { width:32px; height:32px; border-radius:7px; }
    .cv-entry:not(:last-child)::before { left:16px; top:40px; }
    .cv-entry-heading { flex-direction:column; align-items:flex-start; gap:3px; }
    .cv-dates { font-size:12px; }
    .cv-skills > div { grid-template-columns:1fr; gap:3px; }
}
@media print {
    .cv-downloads,.cv-jump,.cv-more,.cv-expand { display:none !important; }
    .cv-print-extra { display:grid; }
    .cv-section { margin-top:24px; }
    .cv-entry { grid-template-columns:1fr; padding-bottom:24px; }
    .cv-emblem,.cv-entry::before { display:none; }
    .cv-section-top { display:block; }
    .cv-entry h3 { break-after:avoid; }
    .cv-highlights li,.cv-qualification { break-inside:avoid; }
}
</style>
