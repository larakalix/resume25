import { createCMSClient } from '@lemonadecms/client';
import type { PortfolioSource } from '../../domain/content/models.ts';
import type { ContentRepositories } from '../../domain/content/repositories.ts';
import { createLocalRepositories } from './local-repositories.ts';
import { createLemonadeSource } from './lemonade-source.ts';
import { createSnapshotRepositories } from './snapshot-repositories.ts';

export interface ContentSettings {
    provider: 'local' | 'lemonade';
    projectId: string;
    publicKey: string;
    locale: string;
    rootEntryId: string;
    cacheTtlSeconds: number;
}
export interface ContentSettingsInput {
    provider?: unknown;
    projectId?: unknown;
    publicKey?: unknown;
    locale?: unknown;
    rootEntryId?: unknown;
    cacheTtlSeconds?: unknown;
}
export class ContentConfigurationError extends Error {}
const text = (value: unknown) => typeof value === 'string' ? value.trim() : '';

/** Server configuration only. No credential values are included in validation errors. */
export function resolveContentSettings(input: ContentSettingsInput): ContentSettings {
    const provider = text(input.provider) || 'local';
    if (provider !== 'local' && provider !== 'lemonade') throw new ContentConfigurationError('NUXT_CONTENT_PROVIDER must be local or lemonade.');
    const projectId = text(input.projectId);
    const publicKey = text(input.publicKey);
    const locale = text(input.locale);
    const rootEntryId = text(input.rootEntryId);
    const ttl = input.cacheTtlSeconds;
    if (ttl !== undefined && ttl !== null && typeof ttl !== 'string' && typeof ttl !== 'number') throw new ContentConfigurationError('NUXT_LEMONADE_CACHE_TTL_SECONDS must be an integer from 0 to 3600.');
    const cacheTtlSeconds = ttl === undefined || ttl === null || ttl === '' ? 60 : Number(ttl);
    if (!Number.isInteger(cacheTtlSeconds) || cacheTtlSeconds < 0 || cacheTtlSeconds > 3600) throw new ContentConfigurationError('NUXT_LEMONADE_CACHE_TTL_SECONDS must be an integer from 0 to 3600.');
    if (provider === 'lemonade') {
        if (!projectId || !publicKey) throw new ContentConfigurationError('Set NUXT_LEMONADE_PROJECT_ID and NUXT_LEMONADE_PUBLIC_KEY before selecting lemonade.');
        if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(projectId)) throw new ContentConfigurationError('NUXT_LEMONADE_PROJECT_ID must be a workspace UUID.');
        if (rootEntryId && !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(rootEntryId)) throw new ContentConfigurationError('NUXT_LEMONADE_ROOT_ENTRY_ID must be an entry UUID or empty.');
    }
    return { provider, projectId, publicKey, locale, rootEntryId, cacheTtlSeconds };
}

export function contentSettingsFromEnvironment(env: Record<string, string | undefined>): ContentSettings {
    return resolveContentSettings({
        provider: env.NUXT_CONTENT_PROVIDER,
        projectId: env.NUXT_LEMONADE_PROJECT_ID,
        publicKey: env.NUXT_LEMONADE_PUBLIC_KEY,
        locale: env.NUXT_LEMONADE_LOCALE,
        rootEntryId: env.NUXT_LEMONADE_ROOT_ENTRY_ID,
        cacheTtlSeconds: env.NUXT_LEMONADE_CACHE_TTL_SECONDS,
    });
}

/** Coalesces concurrent reads; failed refreshes are surfaced rather than replaced by local data. */
export function createCachedRepositories(loadSource: () => Promise<PortfolioSource>, ttlMs = 60_000, now = Date.now): ContentRepositories {
    let cached: ContentRepositories | undefined;
    let expiresAt = 0;
    let pending: Promise<ContentRepositories> | undefined;
    const read = (): Promise<ContentRepositories> => {
        if (cached && now() < expiresAt) return Promise.resolve(cached);
        if (pending) return pending;
        pending = loadSource().then(createSnapshotRepositories).then(repositories => {
            cached = repositories;
            expiresAt = now() + ttlMs;
            return repositories;
        }).finally(() => { pending = undefined; });
        return pending;
    };
    return {
        site: { async getSite() { return (await read()).site.getSite(); } },
        profile: { async getProfile() { return (await read()).profile.getProfile(); } },
        projects: { async listProjects() { return (await read()).projects.listProjects(); } },
        articles: {
            async listArticles() { return (await read()).articles.listArticles(); },
            async findArticle(slug) { return (await read()).articles.findArticle(slug); },
        },
        resume: {
            async getResume() { return (await read()).resume.getResume(); },
            async listRecentRoles(limit) { return (await read()).resume.listRecentRoles(limit); },
        },
    };
}

export function createContentRepositories(settings: ContentSettings): ContentRepositories {
    if (settings.provider === 'local') return createLocalRepositories();
    const client = createCMSClient({ projectId: settings.projectId, publicKey: settings.publicKey, timeoutMs: 10_000 });
    const load = createLemonadeSource(client, {
        ...(settings.locale ? { locale: settings.locale } : {}),
        ...(settings.rootEntryId ? { rootEntryId: settings.rootEntryId } : {}),
    });
    return createCachedRepositories(load, settings.cacheTtlSeconds * 1000);
}
