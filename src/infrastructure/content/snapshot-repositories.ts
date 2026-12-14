import { array, parse } from 'valibot';
import type { ArticleSummary, PortfolioSource, SiteContent } from '../../domain/content/models.ts';
import type { ContentRepositories } from '../../domain/content/repositories.ts';
import { pageSchema, postSchema, projectSchema, settingsSchema } from '../../schemas/portfolio-schema.ts';
import { resumeSchema } from '../../schemas/resume-schema.ts';

function assertUnique(values: string[], label: string) {
    if (new Set(values).size !== values.length) throw new Error(`Duplicate ${label}`);
}

/** Validates one complete publication without importing local data or a vendor SDK. */
export function createSnapshotRepositories(source: PortfolioSource): ContentRepositories {
    const projects = structuredClone(parse(array(projectSchema), source.projects));
    const posts = structuredClone(parse(array(postSchema), source.posts));
    const resume = structuredClone(parse(resumeSchema, source.resume));
    const settings = structuredClone(parse(settingsSchema, source.config));
    if (!(source.config.pages instanceof Map)) throw new Error('Published pages must be an ordered Map');
    const pages = Object.fromEntries([...source.config.pages].map(([key, page]) => {
        if (typeof key !== 'string' || !key.trim()) throw new Error('Invalid published page key');
        return [key, structuredClone(parse(pageSchema, page))];
    }));
    const site: SiteContent = { ...settings, profile: resume.profile, pages, blog: [] };
    assertUnique(projects.map(item => item.id), 'project identity');
    assertUnique(posts.map(item => item.id), 'article identity');
    assertUnique(posts.map(item => item.slug), 'article slug');
    const copy = <T>(value: T): T => structuredClone(value);
    const summaries = (): ArticleSummary[] => posts.map(({ id, title, slug, excerpt, date, tags, image }) => ({
        id, title, slug, excerpt, date, tags: [...tags], ...(image ? { image } : {}),
    }));

    return {
        site: { async getSite() { return copy(site); } },
        profile: { async getProfile() { return copy(resume.profile); } },
        projects: { async listProjects() { return copy(projects); } },
        articles: {
            async listArticles() { return summaries(); },
            async findArticle(slug) { return copy(posts.find(post => post.slug === slug) ?? null); },
        },
        resume: {
            async getResume() { return copy(resume); },
            async listRecentRoles(limit) {
                return resume.experience.slice(0, Math.max(0, limit)).map(({ id, company, role, startDate, endDate }) => ({ id, company, role, startDate, endDate }));
            },
        },
    };
}
