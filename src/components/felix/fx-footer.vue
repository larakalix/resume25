<script setup lang="ts">
const { config, profile } = useContent()
</script>
<template>
  <footer class="f-footer f-container">
    <div class="f-footer-links">
      <NuxtLink to="/contact">Contact</NuxtLink>
      <a v-for="link in config.socials" :key="link.name" :href="link.href" target="_blank" rel="noreferrer noopener">{{ link.name }}</a>
      <span>© {{ new Date().getFullYear() }} {{ profile.name }}</span>
    </div>
    <span class="f-signature" aria-hidden="true">{{ profile.name.split(' ')[0] }}.</span>
  </footer>
</template>
<style scoped>
.f-footer { display:flex; justify-content:space-between; align-items:flex-end; gap:24px; padding-block:32px 40px; }
.f-footer-links { display:flex; align-items:center; flex-wrap:wrap; gap:0 16px; color:var(--f-muted); font-size:12px; }
.f-footer-links a { display:inline-flex; align-items:center; min-height:44px; }
.f-footer-links a:first-child { color:var(--f-ink); text-decoration:underline; text-decoration-color:var(--f-line); text-underline-offset:4px; }
.f-signature { color:var(--f-ink); font-family:Georgia,serif; font-size:28px; font-style:normal; font-weight:400; letter-spacing:-2px; }
@media(max-width:639px) { .f-footer { align-items:flex-start; padding-bottom:24px; } .f-footer-links { gap:0 14px; } .f-footer-links span { flex-basis:100%; } .f-signature { margin-top:6px; } }
</style>
