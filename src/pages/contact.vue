<script setup lang="ts">
import { copyEmail } from '~/utils/copy-email'

const page = usePage('contact')
const { config } = useContent()
const { data: profile, status, error, refresh } = await usePortfolioQuery('profile')
const analytics = usePostHog()
const copying = ref(false)
const feedback = ref('')
const copied = computed(() => feedback.value.startsWith('Email copied.'))
const destinations = computed(() => {
    const candidates = [...config.contactLinks.filter(link => link.name !== 'Email'), ...config.socials]
    return candidates.filter((link, index) => candidates.findIndex(item => item.href === link.href) === index)
})

function displayAddress(address: string) {
    const url = new URL(address)
    return `${url.hostname.replace(/^www\./, '')}${url.pathname.replace(/\/$/, '')}`
}

function trackDestination(name: string) {
    analytics?.capture('contact_link_clicked', {
        link_name: name,
        link_type: name === 'Email' ? 'email' : 'external',
    })
}

async function copyAddress() {
    if (!profile.value || copying.value) return
    copying.value = true
    feedback.value = ''
    try {
        const writer = navigator.clipboard?.writeText.bind(navigator.clipboard)
        feedback.value = await copyEmail(profile.value.email, writer)
    } finally {
        copying.value = false
    }
}
</script>

<template>
    <div class="reach-page">
        <header class="f-page-head">
            <h1 class="f-page-title">{{ page.title }}</h1>
            <p class="f-lede">For a project, an engineering opportunity, or a conversation about the web, start with an email.</p>
        </header>

        <section v-if="profile" class="reach-addresses" aria-label="Contact options">
            <div class="reach-row reach-email">
                <span class="reach-label">Email</span>
                <a :href="`mailto:${profile.email}`" data-cursor="Email" @click="trackDestination('Email')">{{ profile.email }}</a>
                <button type="button" class="reach-copy f-text-button" :disabled="copying" :aria-busy="copying" @click="copyAddress">
                    <FxIcon :name="copied ? 'check' : 'copy'" />
                    {{ copying ? 'Copying…' : copied ? 'Copied' : 'Copy email' }}
                </button>
            </div>
            <p class="reach-feedback" role="status" aria-live="polite" aria-atomic="true">{{ feedback }}</p>
            <ul class="reach-links">
                <li v-for="destination in destinations" :key="destination.href">
                    <a :href="destination.href" class="reach-row reach-link" target="_blank" rel="noopener noreferrer" data-cursor="Visit" @click="trackDestination(destination.name)">
                        <span class="reach-label">{{ destination.name }}</span>
                        <span class="reach-url">{{ displayAddress(destination.href) }}</span>
                        <FxIcon name="arrow" />
                    </a>
                </li>
            </ul>
            <a :href="profile.phoneHref" class="reach-row reach-link" @click="trackDestination('Phone')">
                <span class="reach-label">Phone</span>
                <span class="reach-url">{{ profile.phone }}</span>
                <FxIcon name="arrow" />
            </a>
            <div class="reach-row reach-location">
                <span class="reach-label">Based in</span>
                <p>{{ profile.location }}<span v-if="profile.openToRelocate"> · Open to relocate</span></p>
            </div>
            <NuxtLink to="/resume" class="reach-resume f-text-button">View resume <FxIcon name="arrow" /></NuxtLink>
        </section>
        <FxState v-else :state="error ? 'error' : 'loading'" label="contact details" @retry="refresh()" />
        <p v-if="status === 'error' && profile" class="reach-feedback" role="alert">Contact details could not refresh. The details above remain available.</p>
    </div>
</template>

<style scoped>
.reach-addresses { border-top:1px solid var(--f-line); }
.reach-row { display:grid; grid-template-columns:104px minmax(0,1fr) auto; align-items:center; gap:16px; min-height:48px; padding:2px 0; border-bottom:1px solid var(--f-line); font-size:14px; line-height:1.65; }
.reach-label { color:var(--f-muted); font-size:13px; }
.reach-email>a { display:flex; align-items:center; min-height:44px; width:fit-content; color:var(--f-ink); font-weight:500; overflow-wrap:anywhere; }
.reach-copy { justify-self:end; gap:5px; padding-inline:6px 0; white-space:nowrap; }
.reach-copy :deep(svg) { width:13px; height:13px; }
.reach-feedback { color:var(--f-muted); font-size:13px; line-height:1.6; }
.reach-feedback:not(:empty) { padding-block:12px; }
.reach-link { position:relative; color:var(--f-ink); isolation:isolate; }
.reach-link::before { position:absolute; z-index:-1; inset:2px -10px; border-radius:10px; background:var(--f-panel); content:''; opacity:0; transition:opacity 160ms ease; }
.reach-link:hover::before,.reach-link:focus-visible::before { opacity:1; }
.reach-link> :deep(svg) { width:13px; height:13px; color:var(--f-muted); }
.reach-url { color:var(--f-muted); overflow-wrap:anywhere; }
.reach-link:hover .reach-url,.reach-email>a:hover { color:var(--f-ink); }
.reach-location { grid-template-columns:104px minmax(0,1fr); color:var(--f-muted); }
.reach-location p { margin:0; }
.reach-resume { margin-top:24px; }
.reach-resume :deep(svg) { width:13px; height:13px; }
@media (max-width:540px) {
    .reach-row { grid-template-columns:76px minmax(0,1fr) auto; gap:8px; }
    .reach-email { grid-template-columns:76px minmax(0,1fr); }
    .reach-copy { grid-column:2; justify-self:start; margin-top:-8px; padding-left:0; }
    .reach-location { grid-template-columns:76px minmax(0,1fr); }
}
@media (prefers-reduced-motion:reduce) { .reach-link::before { transition:none; } }
</style>
