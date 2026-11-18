<script setup lang="ts">
import type { Profile } from '~/domain/content/models'
import { copyEmail } from '~/utils/copy-email'
const { profile } = defineProps<{ profile: Profile }>()
const { config } = useContent()
const posthog = usePostHog()
const feedback = ref('')
const copying = ref(false)
const copied = computed(() => feedback.value.startsWith('Email copied.'))
const socialLinks = computed(() => {
    const links = config.contactLinks.filter(link => link.name !== 'Email')
    return [...links, ...config.socials.filter(social => !links.some(link => link.href === social.href))]
})
function trackContactLinkClick(name: string) { posthog?.capture('contact_link_clicked', { link_name: name, link_type: name === 'Email' ? 'email' : 'external' }) }
async function copyAddress() { copying.value = true; feedback.value = ''; feedback.value = await copyEmail(profile.email, navigator.clipboard?.writeText.bind(navigator.clipboard)); copying.value = false }
</script>
<template>
    <section class="contact-details" aria-labelledby="contact-options">
        <h2 id="contact-options" class="sr-only">Contact options</h2>
        <div class="contact-direct">
            <p class="contact-label">Start with an email</p>
            <a :href="`mailto:${profile.email}`" class="contact-email" @click="trackContactLinkClick('Email')">{{ profile.email }}<AtMotionArrow /></a>
            <div class="copy-action">
                <UButton color="primary" variant="outline" class="copy-button" :loading="copying" loading-icon="mdi:loading" :icon="copied ? 'mdi:check' : 'mdi:content-copy'" @click="copyAddress">{{ copied ? 'Copied' : 'Copy email' }}</UButton>
                <p class="contact-feedback" role="status" aria-live="polite" aria-atomic="true">{{ feedback }}</p>
            </div>
        </div>
        <div class="contact-bottom">
            <div class="contact-location">
                <p class="contact-label">Based in</p>
                <p>{{ profile.location }}</p>
                <p v-if="profile.openToRelocate" class="relocation-note">Open to relocate</p>
                <a :href="profile.phoneHref" class="contact-phone" @click="trackContactLinkClick('Phone')">{{ profile.phone }}</a>
            </div>
            <div class="contact-elsewhere">
                <h3 class="contact-label">Elsewhere</h3>
                <ul class="contact-socials">
                    <li v-for="link in socialLinks" :key="link.name"><a :href="link.href" target="_blank" rel="noopener noreferrer" @click="trackContactLinkClick(link.name)">{{ link.name }}<AtMotionArrow /></a></li>
                </ul>
                <NuxtLink to="/resume" class="text-action">View resume <AtMotionArrow /></NuxtLink>
            </div>
        </div>
    </section>
</template>

<style scoped>
.contact-direct { padding:2.5rem 0 4rem; }
.contact-label { color:var(--color-paragraph); font-size:.875rem; font-weight:400; }
.contact-email {
    display:flex;
    align-items:center;
    justify-content:space-between;
    gap:2rem;
    width:fit-content;
    max-width:100%;
    min-height:44px;
    margin-top:1rem;
    color:var(--color-title);
    font-size:clamp(1.5rem,4vw,3rem);
    font-weight:600;
    letter-spacing:-.04em;
    line-height:1.15;
    overflow-wrap:anywhere;
}
.contact-email:hover { color:var(--color-accent); }
.contact-email :deep(.motion-arrow) { width:clamp(28px,5vw,64px); height:clamp(28px,5vw,64px); flex-shrink:0; }
.copy-action { display:flex; align-items:center; flex-wrap:wrap; gap:1.25rem; margin-top:2rem; }
.copy-button { min-height:44px; border-radius:6px; padding-inline:1rem; }
.contact-feedback { color:var(--color-title); font-size:.9375rem; max-width:52ch; }
.contact-bottom {
    display:grid;
    grid-template-columns:1fr 1.4fr;
    gap:4rem;
    padding:2.5rem;
    background:var(--color-surface);
}
.contact-location > p:nth-child(2) { font-size:1.25rem; margin-top:.8rem; }
.relocation-note { color:var(--color-paragraph); font-size:.9375rem; margin-top:.2rem; }
.contact-phone { display:inline-flex; align-items:center; min-height:44px; margin-top:1rem; color:var(--color-title); }
.contact-socials { display:flex; flex-wrap:wrap; gap:.25rem 2rem; margin-top:.75rem; }
.contact-socials a { display:inline-flex; align-items:center; gap:.5rem; min-height:44px; font-size:1rem; }
.contact-socials a:hover,.contact-phone:hover { color:var(--color-accent); }
.contact-elsewhere > .text-action { margin-top:1.5rem; }
@media (max-width:767px) {
    .contact-direct { padding:1.75rem 0 3rem; }
    .contact-email { gap:.75rem; font-size:clamp(1.5rem,6.5vw,2.4rem); }
    .contact-bottom { grid-template-columns:1fr; gap:2.5rem; padding:1.5rem; }
}
</style>
