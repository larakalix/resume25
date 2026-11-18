<script setup lang="ts">
const { data: home, error, status, refresh } = await usePortfolioQuery('home')
const { config, getPage } = useContent()
const page = getPage('home')
const posthog = usePostHog()
const additionalIntroduction = page?.description
    .split('|')
    .slice(1)
    .map(text => text.trim())
    .filter(Boolean) ?? []

function trackContactClick() {
    posthog?.capture('contact_cta_clicked', {
        cta_text: page?.action?.text,
        cta_href: page?.action?.href,
    })
}
</script>

<template>
    <div v-if="home" class="peach-home">
        <div class="peach-introduction">
            <header class="peach-intro-copy">
                <h1 class="page-title">I'm {{ home.profile.name }}</h1>
                <p class="page-subtitle">{{ home.profile.headline }}</p>
                <p class="peach-summary">{{ home.profile.summary }}</p>
                <div class="peach-intro-actions">
                    <NuxtLink v-if="page?.action" :to="page.action.href" class="text-action peach-contact-action" @click="trackContactClick">
                        {{ page.action.text }} <AtMotionArrow />
                    </NuxtLink>
                    <NuxtLink to="/resume" class="text-action">View resume <AtMotionArrow /></NuxtLink>
                </div>
            </header>

            <aside class="peach-sidebar">
                <MlSidebarNavigation :items="config.navItems" />
            </aside>
        </div>

        <div class="peach-projects">
            <p v-for="paragraph in additionalIntroduction" :key="paragraph" class="peach-projects-intro">{{ paragraph }}</p>
            <MlProjects :projects="home.projects" title="Recent projects" variant="compact" tracking-variant="studio" expandable />
        </div>
    </div>
    <div v-else class="page-state" :role="error ? 'alert' : 'status'">
        <h1 class="page-title">{{ error ? 'The portfolio could not load.' : 'Loading portfolio…' }}</h1>
        <p v-if="error">Please try again, or visit the resume.</p>
        <UButton v-if="status === 'error'" variant="outline" @click="refresh()">Try again</UButton>
        <NuxtLink v-if="error" to="/resume" class="text-action">View resume <AtMotionArrow /></NuxtLink>
    </div>
</template>
