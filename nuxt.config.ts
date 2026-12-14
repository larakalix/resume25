// https://nuxt.com/docs/api/configuration/nuxt-config

export default defineNuxtConfig({
    compatibilityDate: "2024-11-01",
    devtools: { enabled: false },
    colorMode: {
        preference: "light",
        fallback: "light",
        classPrefix: "",
        classSuffix: "",
        storage: "localStorage",
        storageKey: "nuxt-color-mode",
    },
    srcDir: "src/",
    serverDir: "src/server",
    // Shared CMS adapters also run directly in Node's TypeScript export/test scripts.
    typescript: {
        tsConfig: { compilerOptions: { allowImportingTsExtensions: true } },
        nodeTsConfig: { compilerOptions: { allowImportingTsExtensions: true } },
    },
    css: ["~/assets/css/felix.css"],
    modules: [
        "@nuxtjs/color-mode",
        "@nuxt/eslint",
        "@nuxt/icon",
        "@nuxt/image",
        "@nuxt/ui",
    ],
    runtimeConfig: {
        contentProvider: 'local',
        lemonade: {
            projectId: '',
            publicKey: '',
            locale: '',
            rootEntryId: '',
            cacheTtlSeconds: 60,
        },
        public: {
            siteUrl: "",
            posthog: {
                publicKey: process.env.NUXT_PUBLIC_POSTHOG_PROJECT_TOKEN || '',
                host: process.env.NUXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com',
            },
        },
    },
    image: {
        provider: "portfolio",
        providers: { portfolio: { provider: "~/providers/portfolio" } },
    },
    app: {
        head: { htmlAttrs: { lang: "en" } },
    },
    routeRules: {
        "/": { prerender: true },
        "/projects": { prerender: true },
        "/blog": { prerender: true },
        "/contact": { prerender: true },
        "/resume": { prerender: true },
        "/not-found": { prerender: false },
    },
    nitro: {
        typescript: { tsConfig: { compilerOptions: { allowImportingTsExtensions: true } } },
        prerender: {
            routes: [
                '/api/portfolio/site', '/api/portfolio/home', '/api/portfolio/profile', '/api/portfolio/projects',
                '/api/portfolio/articles/list', '/api/portfolio/resume',
            ],
            ignore: ["/not-found"],
        },
        hooks: {
            async 'prerender:routes'(routes) {
                const { contentSettingsFromEnvironment, createContentRepositories } = await import('./src/infrastructure/content/content-service.ts');
                const repositories = createContentRepositories(contentSettingsFromEnvironment(process.env));
                for (const article of await repositories.articles.listArticles()) {
                    routes.add(`/post/${article.slug}`);
                    routes.add(`/api/portfolio/articles/${article.slug}`);
                }
            },
        },
    },
    components: [{ path: "~/components", pathPrefix: false }],
    icon: {
        fallbackToApi: false,
    },
    ui: {
        fonts: false,
        theme: {
            colors: [
                "primary",
                "secondary",
                "tertiary",
                "info",
                "success",
                "warning",
                "error",
            ],
        },
    },
});
