<script setup lang="ts">
import { formatResumeDate } from '~/utils/resume-date'
usePage('home')
const { data: home, status, error, refresh } = await usePortfolioQuery('home')
const { config } = useContent()
const analytics = usePostHog()
function viewProjects() { analytics?.capture('view_all_projects_clicked') }
function contact() { analytics?.capture('contact_cta_clicked',{ cta_text:'Get in touch',cta_href:'/contact' }) }
function projectDestination(name: string) { const project = home.value?.projects.find(item => item.name === name); return project ? `/projects#project-${project.id}` : '/projects' }
</script>
<template>
  <div v-if="home" class="f-home">
    <section class="f-introduction" aria-labelledby="visitor-introduction">
      <div class="f-person">
        <img src="/ivan-lara-portrait.webp" :alt="home.profile.name" width="44" height="44" fetchpriority="high">
        <div><h1 id="visitor-introduction">{{ home.profile.name }}</h1><div class="f-person-meta"><span>{{ home.profile.headline }}</span><span>{{ home.profile.location.replace(/\bNC\b/, 'North Carolina') }}</span></div></div>
      </div>
      <div class="f-introduction-copy">
        <p>{{ home.profile.summary }}</p>
        <p>Recent work includes <NuxtLink :to="projectDestination('Booqself')" class="f-inline-link">Booqself</NuxtLink>, <NuxtLink :to="projectDestination('Lemonade CMS')" class="f-inline-link">Lemonade CMS</NuxtLink> and <NuxtLink :to="projectDestination('Isobar Studio')" class="f-inline-link">Isobar Studio</NuxtLink>. I write about <NuxtLink to="/blog" class="f-inline-link">frontend development</NuxtLink> and share code on <a :href="config.socials.find(item => item.name === 'GitHub')?.href" class="f-inline-link"><FxIcon name="github" /> GitHub</a>. For project enquiries or engineering opportunities, say hello by <a :href="`mailto:${home.profile.email}`" class="f-inline-link" @click="contact"><FxIcon name="mail" /> email</a>.</p>
      </div>
    </section>
    <section class="f-home-section" aria-labelledby="home-projects">
      <FxSectionHeading id="home-projects" title="Projects" to="/projects" action="All projects" @action="viewProjects" />
      <FxProjectList :projects="home.projects" tracking-variant="studio" />
    </section>
    <section v-if="home.articles.length" class="f-home-section" aria-labelledby="home-writing">
      <FxSectionHeading id="home-writing" title="Writing" to="/blog" action="All articles" />
      <FxArticleList :articles="home.articles" compact />
    </section>
    <section class="f-home-section" aria-labelledby="home-experience">
      <FxSectionHeading id="home-experience" title="Experience" to="/resume" action="Resume" />
      <ul class="f-list f-home-experience">
        <li v-for="role in home.experience.slice(0,4)" :key="role.id">
          <NuxtLink :to="`/resume#role-${role.id}`" class="f-reactive-row" data-cursor="Experience">
            <span class="f-row-icon"><FxIcon name="briefcase" /></span>
            <span class="f-row-copy"><span class="f-row-title">{{ role.company }}</span><span class="f-row-description">{{ role.role }}</span></span>
            <span class="f-row-meta"><time :datetime="role.startDate">{{ formatResumeDate(role.startDate) }}</time> — <time v-if="role.endDate" :datetime="role.endDate">{{ formatResumeDate(role.endDate) }}</time><span v-else>Present</span></span>
          </NuxtLink>
        </li>
      </ul>
    </section>
    <section class="f-home-section f-home-hello" aria-labelledby="home-hello">
      <FxSectionHeading id="home-hello" title="Say hello" />
      <p>For project enquiries or engineering opportunities, reach out by email or connect on LinkedIn.</p>
      <div class="f-hello-links"><a :href="`mailto:${home.profile.email}`" class="f-button" data-cursor="Email" @click="contact"><FxIcon name="mail" />{{ home.profile.email }}</a><NuxtLink to="/contact" class="f-text-button" @click="contact">More ways to connect <FxIcon name="arrow" /></NuxtLink></div>
    </section>
  </div>
  <div v-else><h1 class="f-page-title">Ivan Lara</h1><FxState :state="error ? 'error' : status === 'pending' ? 'loading' : 'empty'" label="portfolio" @retry="refresh()" /></div>
</template>
<style scoped>
.f-person { display:flex; align-items:center; gap:14px; }
.f-person img { width:44px; height:44px; flex-shrink:0; border-radius:50%; object-fit:cover; object-position:50% 18%; }
.f-person h1 { font-size:15px; font-weight:500; line-height:1.25; letter-spacing:-.018em; }
.f-person-meta { display:flex; flex-wrap:wrap; gap:0 8px; margin-top:4px; color:var(--f-muted); font-size:13px; line-height:1.5; }
.f-person-meta>span+span::before { content:'·'; margin-right:8px; }
.f-introduction-copy { margin-top:32px; color:var(--f-muted); font-size:15px; line-height:1.625; }
.f-introduction-copy p+p { margin-top:16px; }
.f-introduction-copy .f-inline-link { font-weight:500; text-decoration:none; white-space:normal; }
.f-introduction-copy .f-inline-link:hover { text-decoration:underline; text-underline-offset:3px; }
.f-introduction-copy svg { display:inline-block; width:14px; height:14px; vertical-align:-2px; }
.f-home-section { margin-top:112px; }
.f-home-experience .f-row-meta { font-size:12px; }
.f-home-experience .f-row-description { font-size:13px; }
.f-home-hello>p { color:var(--f-muted); font-size:14px; line-height:1.75; }
.f-hello-links { display:flex; flex-wrap:wrap; align-items:center; gap:8px 20px; margin-top:20px; }
@media(max-width:639px) {
  .f-person { align-items:flex-start; }
  .f-person-meta { gap:2px 8px; }
  .f-person-meta>span:first-child { flex-basis:100%; }
  .f-person-meta>span:nth-child(2)::before { display:none; }
  .f-home-section { margin-top:72px; }
  .f-home-experience .f-row-meta { grid-column:2; margin-top:-7px; }
}
</style>
