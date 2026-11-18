<script setup lang="ts">
const { config } = useContent()
const year = new Date().getFullYear()
</script>

<template>
    <footer class="site-footer">
        <ul class="footer-socials" aria-label="Social links">
            <li v-for="social in config.socials" :key="social.name">
                <a :href="social.href" target="_blank" rel="noopener noreferrer">
                    <Icon :name="social.icon" aria-hidden="true" />
                    <span>{{ social.name }}</span>
                </a>
            </li>
        </ul>
        <p class="footer-meta">© {{ year }} Ivan Lara. Built with Nuxt.</p>
    </footer>
</template>
