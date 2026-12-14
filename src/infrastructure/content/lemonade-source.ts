import sanitizeHtml from 'sanitize-html';
import type { PortfolioSource } from '../../domain/content/models.ts';
import type { SeedDocument, SeedEntry } from '../../cms/lemonade/types.ts';
import { restoreLemonadeSeed } from '../../cms/lemonade/seed.ts';

export const lemonadeModelKeys = ['profile', 'project', 'article', 'experience', 'page', 'resume', 'site_settings'] as const;
type ModelKey = typeof lemonadeModelKeys[number];
export interface LemonadeDeliveryEntry {
    id: string;
    fields: Record<string, unknown>;
    publishedAt: string | null;
    contentType?: { key: string };
}
/** The ordinary published SDK client satisfies this narrow read-only boundary. */
export interface LemonadeTransport {
    content(model: string): {
        entries(options: { limit: number; maxPages: number; locale?: string }): AsyncIterable<LemonadeDeliveryEntry>;
    };
}
export interface LemonadeSourceOptions {
    locale?: string;
    rootEntryId?: string;
    sanitizeHtml?: (html: string) => string;
}
interface IndexedEntry { model: ModelKey; entry: LemonadeDeliveryEntry }
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const record = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value);

/** CMS article HTML is untrusted; only ordinary editorial markup is delivered. */
export function sanitizeLemonadeArticleHtml(html: string): string {
    return sanitizeHtml(html, {
        allowedTags: ['p', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'a', 'strong', 'em', 'b', 'i', 'u', 's', 'small', 'sup', 'sub', 'mark', 'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'figure', 'figcaption', 'img', 'table', 'caption', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td'],
        allowedAttributes: {
            a: ['href', 'title', 'target', 'rel'], img: ['src', 'alt', 'width', 'height', 'loading'],
            code: ['class'], pre: ['class'], th: ['colspan', 'rowspan', 'scope'], td: ['colspan', 'rowspan'], ol: ['start'],
        },
        allowedSchemes: ['https', 'mailto', 'tel'],
        allowedSchemesByTag: { img: ['https'] },
        allowProtocolRelative: false,
        nonTextTags: ['script', 'style', 'textarea', 'option', 'iframe', 'object', 'embed'],
        transformTags: {
            a(tagName, attribs) {
                return { tagName, attribs: attribs.target === '_blank' ? { ...attribs, rel: 'noopener noreferrer' } : attribs };
            },
        },
    });
}

/** Fetch a bounded published graph and adapt it without changing domain/query contracts. */
export function createLemonadeSource(client: LemonadeTransport, options: LemonadeSourceOptions = {}): () => Promise<PortfolioSource> {
    if (options.locale !== undefined && (typeof options.locale !== 'string' || !options.locale.trim())) throw new Error('Lemonade locale must be a non-empty string');
    if (options.rootEntryId !== undefined && !uuid.test(options.rootEntryId)) throw new Error('Lemonade root entry ID must be a UUID');
    const locale = options.locale;
    const rootId = options.rootEntryId?.toLowerCase();
    const sanitize = options.sanitizeHtml ?? sanitizeLemonadeArticleHtml;

    return async () => {
        const collections = await Promise.all(lemonadeModelKeys.map(async model => {
            const entries: LemonadeDeliveryEntry[] = [];
            for await (const entry of client.content(model).entries({ limit: 100, maxPages: 10, ...(locale === undefined ? {} : { locale }) })) {
                if (entries.length >= 1000) throw new RangeError('Lemonade collection exceeded the publication budget');
                if (!record(entry) || typeof entry.id !== 'string' || !uuid.test(entry.id) || !record(entry.fields)) throw new Error(`Invalid Lemonade ${model} entry`);
                if (typeof entry.publishedAt !== 'string' || !Number.isFinite(Date.parse(entry.publishedAt))) throw new Error(`Unpublished Lemonade ${model} entry`);
                if (entry.contentType !== undefined && (!record(entry.contentType) || entry.contentType.key !== model)) throw new Error(`Wrong Lemonade ${model} collection type`);
                entries.push(entry);
            }
            return { model, entries };
        }));
        const index = new Map<string, IndexedEntry>();
        for (const { model, entries } of collections) {
            for (const entry of entries) {
                const id = entry.id.toLowerCase();
                if (index.has(id)) throw new Error('Duplicate Lemonade entry UUID');
                index.set(id, { model, entry });
            }
        }
        const roots = collections.find(collection => collection.model === 'site_settings')!.entries;
        const root = rootId ? roots.find(entry => entry.id.toLowerCase() === rootId) : roots.length === 1 ? roots[0] : undefined;
        if (!root) throw new Error(rootId ? 'Configured Lemonade site settings entry is not published' : 'Expected exactly one published Lemonade site settings entry');

        const selected = new Map<string, SeedEntry>();
        const visitReference = (value: unknown, model: ModelKey): { $ref: string } => {
            const id = typeof value === 'string' ? value : record(value) ? value.id : undefined;
            if (typeof id !== 'string' || !uuid.test(id)) throw new Error(`Invalid Lemonade ${model} reference`);
            const target = index.get(id.toLowerCase());
            if (!target || target.model !== model) throw new Error(`Missing, unpublished or wrong-type Lemonade ${model} reference`);
            return { $ref: visit(target) };
        };
        const visitReferences = (value: unknown, model: ModelKey) => {
            if (!Array.isArray(value)) throw new Error(`Expected ordered Lemonade ${model} references`);
            const references = value.map(item => visitReference(item, model));
            if (new Set(references.map(reference => reference.$ref)).size !== references.length) throw new Error(`Duplicate Lemonade ${model} reference`);
            return references;
        };
        const visit = ({ model, entry }: IndexedEntry): string => {
            const seedKey = `${model}:${entry.id.toLowerCase()}`;
            if (selected.has(seedKey)) return seedKey;
            const fields = structuredClone(entry.fields);
            selected.set(seedKey, { seed_key: seedKey, content_type: model, fields });
            if (model === 'site_settings') {
                fields.resume = visitReference(fields.resume, 'resume');
                fields.pages = visitReferences(fields.pages, 'page');
                fields.projects = visitReferences(fields.projects, 'project');
                fields.articles = visitReferences(fields.articles, 'article');
            } else if (model === 'resume') {
                fields.profile = visitReference(fields.profile, 'profile');
                fields.experience = visitReferences(fields.experience, 'experience');
            } else if (model === 'article') {
                if (typeof fields.content_html !== 'string') throw new Error('Invalid Lemonade article HTML');
                fields.content_html = sanitize(fields.content_html);
                if (fields.image_path == null) delete fields.image_path;
            } else if (model === 'project') {
                if (fields.demo_path == null) delete fields.demo_path;
            } else if (model === 'profile') {
                if (fields.links == null) fields.links = [];
            } else if (model === 'page') {
                if (fields.subtitle == null) delete fields.subtitle;
                if (fields.action == null) fields.action = null;
            }
            return seedKey;
        };
        const selectedRoot = visit(index.get(root.id.toLowerCase())!);
        const pages = [...selected.values()].filter(entry => entry.content_type === 'page');
        if (new Set(pages.map(entry => entry.fields.page_key)).size !== pages.length) throw new Error('Duplicate Lemonade page key');
        const document: SeedDocument = { format: 'resume25-lemonade-seed', version: 1, root: selectedRoot, entries: [...selected.values()] };
        const source = restoreLemonadeSeed(document);
        if (new Set(source.projects.map(project => project.id)).size !== source.projects.length) throw new Error('Duplicate Lemonade project content ID');
        if (new Set(source.posts.map(post => post.id)).size !== source.posts.length || new Set(source.posts.map(post => post.slug)).size !== source.posts.length) throw new Error('Duplicate Lemonade article identity');
        return source;
    };
}
