<script setup lang="ts">
import { formatResumeDate } from '~/utils/resume-date'

const { data: resumeContent, error: resumeError } = await usePortfolioQuery('resume')
if (!resumeContent.value) throw createError({ statusCode: resumeError.value?.statusCode ?? 503, statusMessage: 'Resume could not be loaded' })
const resume = resumeContent.value
const { profile } = resume
const roles = resume.experience.map(role => ({
    ...role,
    featured: role.highlights.filter(item => item.featured),
    additional: role.highlights.filter(item => !item.featured),
}))
const roleOpen = ref<Record<string, boolean>>(Object.fromEntries(roles.map(role => [role.id, false])))
const expandableRoles = roles.filter(role => role.additional.length)
const allExpanded = computed(() => expandableRoles.length > 0 && expandableRoles.every(role => roleOpen.value[role.id]))

function toggleAllRoles() {
    const next = !allExpanded.value
    roleOpen.value = Object.fromEntries(roles.map(role => [role.id, next]))
}

function printResume() {
    window.print()
}

useSeoMeta({
    title: `${profile.name} - Resume`,
    description: profile.summary,
    ogTitle: `${profile.name} - Resume`,
    ogDescription: profile.summary,
})
</script>

<template>
    <article class="resume-page">
        <header class="page-intro resume-intro">
            <div class="resume-heading">
                <h1 class="page-title">{{ profile.name }}</h1>
                <div class="resume-actions">
                    <UButton :to="resume.downloads.pdf" external download="ivan-lara-resume.pdf" color="primary" class="resume-action">Download PDF <AtMotionArrow /></UButton>
                    <UButton :to="resume.downloads.text" external download="ivan-lara-resume.txt" color="primary" variant="outline" class="resume-action">Download text resume</UButton>
                    <UButton color="primary" variant="ghost" class="resume-action" @click="printResume">Print</UButton>
                </div>
            </div>
            <p class="resume-headline">{{ profile.headline }}</p>
            <p class="resume-location">{{ profile.location }}<span v-if="profile.openToRelocate"> · Open to relocate</span></p>
            <ul class="resume-contact">
                <li><a :href="`mailto:${profile.email}`">{{ profile.email }}</a></li>
                <li><a :href="profile.phoneHref">{{ profile.phone }}</a></li>
                <li v-for="link in profile.links" :key="link.url"><a :href="link.url">{{ link.label }} <AtMotionArrow /></a></li>
            </ul>
            <p class="page-description">{{ profile.summary }}</p>
        </header>
        <nav class="resume-section-nav" aria-label="Resume sections">
            <a href="#experience-title">Experience</a>
            <a href="#skills-title">Skills</a>
            <a href="#education-title">Education</a>
            <a href="#certification-title">Certification</a>
            <a href="#languages-title">Languages</a>
        </nav>
        <div class="resume-layout">
            <section aria-labelledby="experience-title" class="resume-experience">
                <div class="section-heading resume-section-heading">
                    <h2 id="experience-title" class="section-title">Experience</h2>
                    <UButton v-if="expandableRoles.length" color="primary" variant="ghost" class="resume-expand-all" :aria-expanded="allExpanded" @click="toggleAllRoles">{{ allExpanded ? 'Collapse all' : 'Expand all' }} <span aria-hidden="true">{{ allExpanded ? '−' : '+' }}</span></UButton>
                </div>
                <section v-for="role in roles" :key="role.id" :aria-labelledby="`role-${role.id}`" class="resume-role">
                    <div class="resume-dates">
                        <time :datetime="role.startDate">{{ formatResumeDate(role.startDate) }}</time>
                        <span aria-hidden="true">—</span>
                        <time v-if="role.endDate" :datetime="role.endDate">{{ formatResumeDate(role.endDate) }}</time>
                        <span v-else>Present</span>
                    </div>
                    <div class="resume-role-main">
                        <header>
                            <h3 :id="`role-${role.id}`">{{ role.company }}</h3>
                            <p class="resume-role-title">{{ role.role }}</p>
                            <p class="resume-role-location">{{ role.location }}<span v-if="role.remote"> · Remote</span></p>
                        </header>
                        <ul class="resume-achievements">
                            <li v-for="item in role.featured" :key="item.id">{{ item.text }}</li>
                        </ul>
                        <UCollapsible v-if="role.additional.length" v-model:open="roleOpen[role.id]" class="resume-details">
                            <template #default="{ open }">
                                <UButton color="primary" variant="link" class="resume-more" :aria-label="`${open ? 'Hide' : 'Show'} more about ${role.company}`">{{ open ? 'Show less' : `Show ${role.additional.length} more details` }} <span aria-hidden="true">{{ open ? '−' : '+' }}</span></UButton>
                            </template>
                            <template #content>
                                <ul class="resume-achievements resume-additional">
                                    <li v-for="item in role.additional" :key="item.id">{{ item.text }}</li>
                                </ul>
                            </template>
                        </UCollapsible>
                        <ul class="resume-achievements resume-print-details">
                            <li v-for="item in role.additional" :key="item.id">{{ item.text }}</li>
                        </ul>
                        <p class="resume-technologies"><span>Technologies</span>{{ role.technologies.join(' · ') }}</p>
                    </div>
                </section>
            </section>
            <aside aria-label="Skills and qualifications" class="resume-qualifications">
                <section class="resume-qualification">
                    <h2 id="skills-title">Skills</h2>
                    <div v-for="group in resume.skillGroups" :key="group.id" class="resume-skill-group">
                        <h3>{{ group.label }}</h3>
                        <p>{{ group.items.join(' · ') }}</p>
                    </div>
                </section>
                <section class="resume-qualification">
                    <h2 id="education-title">Education</h2>
                    <div v-for="item in resume.education" :key="item.id" class="resume-qualification-item">
                        <h3>{{ item.institution }}</h3>
                        <p>{{ item.qualification }}</p>
                        <p>{{ formatResumeDate(item.date) }} · {{ item.status }}</p>
                    </div>
                </section>
                <section class="resume-qualification">
                    <h2 id="certification-title">Certification</h2>
                    <div v-for="item in resume.certifications" :key="item.id" class="resume-qualification-item">
                        <h3>{{ item.issuer }}</h3>
                        <p>{{ item.name }}</p>
                        <p>{{ formatResumeDate(item.date) }}</p>
                    </div>
                </section>
                <section class="resume-qualification">
                    <h2 id="languages-title">Languages</h2>
                    <ul class="resume-languages">
                        <li v-for="language in resume.languages" :key="language.name"><span>{{ language.name }}</span>{{ language.proficiency }}</li>
                    </ul>
                </section>
            </aside>
        </div>
    </article>
</template>

<style scoped>
.resume-intro { max-width:none; }
.resume-heading { display:flex; flex-wrap:wrap; align-items:flex-end; justify-content:space-between; gap:2rem; }
.resume-actions { display:flex; flex-wrap:wrap; gap:.6rem; padding-bottom:.4rem; }
.resume-action { min-height:44px; border-radius:6px; padding-inline:1rem; }
.resume-headline { margin-top:1.5rem; font-size:clamp(1.4rem,2.5vw,2rem); letter-spacing:-.035em; line-height:1.35; }
.resume-location { color:var(--color-paragraph); font-size:.875rem; margin-top:.65rem; }
.resume-contact { display:flex; flex-wrap:wrap; column-gap:2rem; margin-top:1rem; }
.resume-contact a { display:inline-flex; align-items:center; gap:.4rem; min-height:44px; font-size:.875rem; }
.resume-contact a:hover { color:var(--color-accent); }
.resume-intro .page-description { max-width:72ch; margin-top:1.25rem; }
.resume-section-nav { position:sticky; top:0; z-index:20; display:flex; flex-wrap:wrap; gap:.5rem 2rem; background:var(--color-surface); padding:.6rem 1.25rem; margin-bottom:3.5rem; }
.resume-section-nav a { display:inline-flex; align-items:center; min-height:44px; font-size:.875rem; color:var(--color-title); }
.resume-section-nav a:hover { color:var(--color-accent); }
.resume-layout { display:grid; grid-template-columns:minmax(0,1fr) minmax(220px,280px); gap:clamp(2rem,6vw,6rem); }
.resume-experience { min-width:0; }
.resume-section-heading { margin-bottom:2rem; }
.resume-expand-all { gap:.7rem; min-height:44px; border-radius:6px; }
.resume-role { display:grid; grid-template-columns:110px minmax(0,1fr); gap:1.75rem; padding:2rem 1.5rem 3rem; margin-bottom:1.5rem; }
.resume-role:nth-of-type(2n) { background:var(--color-surface); }
.resume-dates { display:flex; flex-direction:column; gap:.15rem; padding-top:.3rem; color:var(--color-paragraph); font-size:.8125rem; font-variant-numeric:tabular-nums; }
.resume-dates > span[aria-hidden] { line-height:1; }
.resume-role-main { min-width:0; }
.resume-role-main h3 { font-size:clamp(1.6rem,2.5vw,2rem); font-weight:500; line-height:1.2; letter-spacing:-.04em; }
.resume-role-title { margin-top:.6rem; font-size:1rem; line-height:1.5; }
.resume-role-location { margin-top:.4rem; color:var(--color-paragraph); font-size:.8125rem; }
.resume-achievements { display:grid; gap:1rem; list-style:disc; padding-left:1.1rem; margin-top:1.5rem; color:var(--color-title); }
.resume-achievements li { font-size:1rem; line-height:1.8; padding-left:.25rem; }
.resume-more { min-height:44px; padding-inline:0; margin-top:1rem; gap:.75rem; }
.resume-additional { margin-top:.75rem; margin-bottom:.75rem; }
.resume-print-details { display:none; }
.resume-technologies { margin-top:1.75rem; color:var(--color-title); font-size:.875rem; line-height:1.75; }
.resume-technologies > span { display:block; margin-bottom:.35rem; color:var(--color-title); font-size:.875rem; font-weight:600; }
.resume-qualifications { display:flex; flex-direction:column; gap:2.5rem; padding-top:.35rem; }
.resume-qualification { padding:1.5rem; background:var(--color-surface); }
.resume-qualification h2 { font-size:1.25rem; font-weight:500; letter-spacing:-.025em; margin-bottom:1.5rem; }
.resume-skill-group + .resume-skill-group,.resume-qualification-item + .resume-qualification-item { margin-top:1.5rem; }
.resume-qualification h3 { font-size:.875rem; font-weight:500; line-height:1.5; margin-bottom:.45rem; }
.resume-qualification p { color:var(--color-paragraph); font-size:.9375rem; line-height:1.75; }
.resume-languages { display:grid; gap:1rem; color:var(--color-title); font-size:.9375rem; }
.resume-languages span { display:block; color:var(--color-title); margin-bottom:.2rem; }
#experience-title,#skills-title,#education-title,#certification-title,#languages-title { scroll-margin-top:6rem; }
@media (max-width:1100px) { .resume-heading { align-items:flex-start; flex-direction:column; gap:1.5rem; } .resume-layout { grid-template-columns:minmax(0,1fr) 240px; gap:2.5rem; } .resume-role { grid-template-columns:90px minmax(0,1fr); gap:1.25rem; } }
@media (max-width:850px) { .resume-layout { grid-template-columns:1fr; } .resume-qualifications { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:2rem; } .resume-section-nav { column-gap:1.4rem; margin-bottom:2.5rem; } }
@media (max-width:540px) { .resume-role { grid-template-columns:1fr; gap:1rem; padding-inline:1rem; } .resume-dates { flex-direction:row; align-items:center; gap:.45rem; } .resume-qualifications { grid-template-columns:1fr; } .resume-section-nav { column-gap:1.1rem; } .resume-section-nav a { font-size:.8125rem; } .resume-actions { gap:.5rem; } .resume-action { font-size:.75rem; padding-inline:.8rem; } }
@media print { .resume-actions,.resume-details,.resume-expand-all,.resume-section-nav { display:none !important; } .resume-print-details { display:grid; } .resume-layout { display:block; } .resume-qualifications { display:block; margin-top:2rem; } .resume-qualification { margin-top:2rem; background:transparent; padding:0; } .resume-intro { padding-top:0; padding-bottom:1.5rem; } .resume-intro .page-title { font-size:2.5rem; } .resume-role { grid-template-columns:90px minmax(0,1fr); padding:1.5rem 0; background:transparent; margin-bottom:0; } .resume-role:nth-of-type(2n) { background:transparent; } .resume-role h3 { break-after:avoid; } .resume-role li,.resume-qualification { break-inside:avoid; } .resume-achievements { color:var(--color-paragraph); } }
</style>
