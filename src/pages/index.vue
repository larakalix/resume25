<script setup lang="ts">
import { formatResumeDate } from '~/utils/resume-date'
const page = usePage('home')
const { data: home, status, error, refresh } = await usePortfolioQuery('home')
const { config } = useContent()
const github = config.socials.find(item => item.name === 'GitHub')
const analytics = usePostHog()
function viewProjects() { analytics?.capture('view_all_projects_clicked') }
function contact() { analytics?.capture('contact_cta_clicked',{ cta_text:'Get in touch',cta_href:'/contact' }) }
</script>
<template>
  <div v-if="home" class="f-home">
    <section class="f-introduction" aria-labelledby="visitor-introduction">
      <div class="f-person">
        <img src="/ivan-lara-portrait.webp" :alt="home.profile.name" width="44" height="44" fetchpriority="high">
        <div><h1 id="visitor-introduction">{{ home.profile.name }}</h1><div class="f-person-meta"><span>{{ home.profile.headline }}</span><span>{{ home.profile.location.replace(/\bNC\b/, 'North Carolina') }}</span></div></div>
      </div>
      <div class="f-introduction-copy">
        <p class="f-introduction-lead">{{ page.subtitle }}</p>
        <p>{{ page.description }} Explore my <NuxtLink to="/projects" class="f-inline-link">projects</NuxtLink> or read my <NuxtLink to="/blog" class="f-inline-link">development notes</NuxtLink>.</p>
      </div>
      <nav class="f-introduction-actions" aria-label="Introduction links">
        <a v-if="github" :href="github.href" class="f-introduction-action"><FxIcon name="github" /><span>GitHub</span></a>
        <a :href="`mailto:${home.profile.email}`" class="f-introduction-action" @click="contact"><FxIcon name="mail" /><span>Email</span></a>
        <NuxtLink to="/resume" class="f-introduction-action"><FxIcon name="document" /><span>Resume</span></NuxtLink>
      </nav>
    </section>
    <section class="f-home-section" aria-labelledby="home-projects">
      <FxSectionHeading id="home-projects" title="Projects" to="/projects" action="All projects" @action="viewProjects" />
      <FxFeaturedProjects :projects="home.projects" />
    </section>
    <section v-if="home.articles.length" class="f-home-section" aria-labelledby="home-writing">
      <FxSectionHeading id="home-writing" title="Writing" to="/blog" action="All articles" />
      <FxArticleList :articles="home.articles" compact />
    </section>
    <section class="f-home-section" aria-labelledby="home-experience">
      <FxSectionHeading id="home-experience" title="Experience" to="/resume" action="Resume" />
      <ul class="f-list f-home-experience" data-focus-list>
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
.f-home { --home-accent:#2558ad; --home-hover:#edf2fa; --home-focus:var(--home-accent); --f-focus:var(--home-focus); --f-selection:#dbe6fa; }
:global(.f-main:has(>.f-home)) { padding-top:72px; }
:global(.dark .f-home) { --home-accent:#9dbbfa; --home-hover:#1c2636; --f-selection:#304466; }
.f-home ::selection { background:var(--f-selection); color:var(--f-ink); }
.f-home :deep(.f-section-action),.f-home .f-text-button,.f-home .f-inline-link { color:var(--home-accent); }
.f-home :deep(.f-section-action:hover),.f-home .f-text-button:hover,.f-home .f-inline-link:hover { text-decoration:underline; text-underline-offset:4px; }
.f-home .f-button { color:var(--home-accent); border-color:var(--home-accent); box-shadow:none; }
.f-home .f-button:hover { background:var(--home-hover); }
.f-person { display:flex; align-items:center; gap:14px; }
.f-person img { width:48px; height:48px; flex-shrink:0; border-radius:50%; object-fit:cover; object-position:50% 18%; }
.f-person h1 { font-size:21px; font-weight:500; line-height:1.25; letter-spacing:-.025em; }
.f-person-meta { display:flex; flex-wrap:wrap; gap:0 8px; margin-top:4px; color:var(--f-muted); font-size:13px; line-height:1.5; }
.f-person-meta>span+span::before { content:'·'; margin-right:8px; }
.f-introduction-copy { margin-top:28px; color:var(--f-muted); font-size:15px; line-height:1.625; }
.f-introduction-lead { max-width:36ch; color:var(--f-ink); font-size:26px; font-weight:500; line-height:1.4; letter-spacing:-.025em; text-wrap:balance; }
.f-introduction-copy p+p { margin-top:12px; }
.f-introduction-copy .f-inline-link { font-weight:500; text-decoration:none; white-space:normal; }
.f-introduction-copy .f-inline-link:hover { text-decoration:underline; text-underline-offset:3px; }
.f-introduction-actions { display:flex; flex-wrap:wrap; align-items:center; gap:4px 24px; margin-top:16px; }
.f-introduction-action { display:inline-flex; align-items:center; gap:7px; min-height:44px; color:var(--home-accent); font-size:13px; font-weight:500; white-space:nowrap; }
.f-introduction-action svg { flex-shrink:0; width:15px; height:15px; }
.f-introduction-action:hover span { text-decoration:underline; text-underline-offset:4px; }
.f-home-section { margin-top:72px; }
.f-introduction+.f-home-section { margin-top:48px; }
.f-home-experience .f-row-meta { font-size:12px; }
.f-home-experience .f-row-description { font-size:13px; }
.f-home-hello>p { color:var(--f-muted); font-size:14px; line-height:1.75; }
.f-hello-links { display:flex; flex-wrap:wrap; align-items:center; gap:8px 20px; margin-top:20px; }
@media(max-width:639px) {
  :global(.f-main:has(>.f-home)) { padding-top:48px; }
  .f-person { align-items:flex-start; }
  .f-person h1 { font-size:20px; }
  .f-introduction-lead { font-size:23px; }
  .f-person-meta { gap:2px 8px; }
  .f-person-meta>span:first-child { flex-basis:100%; }
  .f-person-meta>span:nth-child(2)::before { display:none; }
  .f-introduction-actions { column-gap:20px; }
  .f-home-section { margin-top:56px; }
  .f-introduction+.f-home-section { margin-top:40px; }
  .f-home-experience .f-row-meta { grid-column:2; margin-top:-7px; }
}
</style>
