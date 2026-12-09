<script setup lang="ts">
const mode = useColorMode()
function switchTheme() { mode.preference = mode.value === 'dark' ? 'light' : 'dark' }
</script>
<template>
  <button type="button" class="f-theme-switch" aria-label="Toggle theme" data-cursor="Theme" @click="switchTheme">
    <FxIcon name="sun" class="f-theme-day" /><FxIcon name="moon" class="f-theme-night" />
  </button>
</template>
<style scoped>
.f-theme-switch { display:grid; place-items:center; width:44px; height:44px; padding:13px; border:0; border-radius:10px; background:transparent; color:var(--f-muted); }
.f-theme-switch:hover { color:var(--f-ink); background:var(--f-panel); }
.f-theme-switch svg { grid-area:1/1; width:15px; height:15px; }
.f-theme-night { display:none; }
:global(.dark .f-theme-day) { display:none; }
:global(.dark .f-theme-night) { display:block; }
</style>
