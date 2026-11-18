<script setup lang="ts">
const colorMode = useColorMode()
const posthog = usePostHog()
function toggleTheme() {
    const theme = colorMode.value === 'dark' ? 'light' : 'dark'
    colorMode.preference = theme
    posthog?.capture('theme_toggled', { theme })
}
</script>

<template>
    <button type="button" class="theme-toggle" aria-label="Toggle theme" @click="toggleTheme">
        <Icon name="mdi:weather-sunny" class="theme-sun" aria-hidden="true" />
        <Icon name="mdi:weather-night" class="theme-moon" aria-hidden="true" />
    </button>
</template>
