/** CMS-independent published content. IDs and professional facts come from the source snapshot. */
export interface Project {
    id: string; name: string; description: string; image: string; demo?: string; url: string; tags: string[];
}
export interface ArticleSummary {
    id: string; title: string; slug: string; excerpt: string; date: string; tags: string[]; image?: string;
}
export interface Article extends ArticleSummary { content: string }
export interface Profile {
    name: string; headline: string; location: string; openToRelocate: boolean; summary: string;
    email: string; phone: string; phoneHref: string; links: { label: string; url: string }[];
}
export interface RoleSummary { id: string; company: string; role: string; startDate: string; endDate: string | null }
export interface Experience extends RoleSummary {
    location: string; remote: boolean;
    highlights: { id: string; text: string; featured: boolean }[]; technologies: string[];
}
export interface Resume {
    schemaVersion: 1; sourceDocument: string; profile: Profile; experience: Experience[];
    skillGroups: { id: string; label: string; items: string[] }[];
    education: { id: string; institution: string; qualification: string; date: string; status: string }[];
    certifications: { id: string; issuer: string; name: string; date: string }[];
    languages: { name: string; proficiency: string }[];
    downloads: { pdf: string; text: string };
}
export interface PageContent {
    title: string; subtitle?: string; description: string;
    action?: { text: string; href: string };
    meta: { title: string; description: string; keywords: string };
}
export interface SocialLink { name: string; href: string; icon: string }
export interface SiteSettings {
    app: { title: string; description: string };
    navItems: { name: string; path: string }[];
    socials: SocialLink[];
    contactLinks: { name: string; href: string }[];
}
/** Authoring configuration; Map preserves the source page order. */
export interface SiteConfig extends SiteSettings { pages: Map<string, PageContent>; blog: never[] }
/** JSON-safe published site settings, shared by server APIs and Nuxt payloads. */
export interface SiteContent extends SiteSettings { profile: Profile; pages: Record<string, PageContent>; blog: never[] }
/** A complete provider-neutral publication snapshot. */
export interface PortfolioSource { projects: Project[]; posts: Article[]; resume: Resume; config: SiteConfig }
export interface HomeContent { profile: Profile; projects: Project[]; experience: RoleSummary[]; articles: ArticleSummary[]; skillGroups: Resume['skillGroups'] }
export interface ArticleContent { article: Article; previous: ArticleSummary | null; next: ArticleSummary | null }
export interface ContentQueries { home: HomeContent; projects: Project[]; articles: ArticleSummary[]; profile: Profile; resume: Resume; site: SiteContent }
