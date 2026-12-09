import type { MaybeRefOrGetter } from 'vue';
import type { ArticleContent } from '~/domain/content/models';

export function usePost(slug: MaybeRefOrGetter<string>) {
    // The content DTO owns the dynamic slug response, independently of Nitro's route matcher.
    const request = useRequestFetch() as (url: string, options: { responseType: 'json' }) => Promise<unknown>;
    return useAsyncData<ArticleContent>(() => `portfolio:article:${toValue(slug)}`, async (): Promise<ArticleContent> => await request(`/api/portfolio/articles/${encodeURIComponent(toValue(slug))}`, { responseType: 'json' }) as ArticleContent);
}
