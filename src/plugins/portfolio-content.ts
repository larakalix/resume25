import type { SiteContent } from '~/domain/content/models';

export default defineNuxtPlugin({
    name: 'portfolio-content',
    async setup() {
        const request = useRequestFetch() as (url: string, options: { responseType: 'json' }) => Promise<SiteContent>;
        const { data, error } = await useAsyncData<SiteContent>('portfolio:site', () => request('/api/portfolio/site', { responseType: 'json' }));
        if (error.value || !data.value) throw createError({ statusCode: 503, statusMessage: 'Portfolio content is temporarily unavailable' });
    },
});
