import type { ContentQueries } from '~/domain/content/models';

/** Nuxt adapter: SSR payload reuse prevents a second fetch during hydration. */
export function usePortfolioQuery<K extends keyof ContentQueries>(query: K) {
    // Domain DTOs own this dynamic endpoint's type; avoid Nitro recursively matching a generic route.
    const request = useRequestFetch() as (url: string, options: { responseType: 'json' }) => Promise<unknown>;
    const path = query === 'articles' ? 'articles/list' : query;
    const endpoint: string = `/api/portfolio/${path}`;
    return useAsyncData<ContentQueries[K]>(`portfolio:${query}`, async (): Promise<ContentQueries[K]> => await request(endpoint, { responseType: 'json' }) as ContentQueries[K]);
}
