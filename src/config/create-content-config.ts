import type { Resume, PageContent, SocialLink, SiteConfig } from "../domain/content/models";

export function createContentConfig(resume: Pick<Resume, 'profile'>): SiteConfig {
    const pageKeywords = "ivan, portfolio, web developer, software engineer, full stack developer, javascript, typescript, react, nodejs, express, mongodb, mysql, postgresql";
    const socials: SocialLink[] = [
        { name: "GitHub", href: "https://github.com/larakalix", icon: "mdi:github" },
        ...resume.profile.links.filter(link => link.label === "LinkedIn").map(link => ({
            name: link.label, href: link.url, icon: "mdi:linkedin",
        })),
        { name: "Instagram", href: "https://instagram.com/ukikalix", icon: "mdi:instagram" },
    ];

    return {
        app: {
            title: "Ivan Lara - Portfolio",
            description: resume.profile.summary,
        },
        contactLinks: [
            {
                name: "Email",
                href: `mailto:${resume.profile.email}`,
            },
            {
                name: "Newsletter",
                href: "https://kalixthedev.substack.com",
            },
            ...socials.filter(link => link.name === "GitHub" || link.name === "LinkedIn")
                .map(({ name, href }) => ({ name, href })),
        ],
        socials,
        navItems: [
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: "Projects", path: "/projects" },
            { name: "Resume", path: "/resume" },
            { name: "Contact", path: "/contact" },
        ],
        pages: new Map<string, PageContent>([
            [
                "home",
                {
                    title: "I'm Ivan Lara",
                    subtitle: "I build booking tools, content platforms, and creative experiments.",
                    description: "I work across interfaces and the systems behind them.",
                    action: {
                        text: "Get in touch",
                        href: "/contact",
                    },
                    meta: {
                        title: "Ivan Lara - Portfolio",
                        description: resume.profile.summary,
                        keywords: pageKeywords,
                    },
                },
            ],
            [
                "projects",
                {
                    title: "Projects",
                    subtitle: "",
                    description: "Products, reusable interfaces and tools. A selection of my work, with the details and a link to each project.",
                    meta: {
                        title: "Ivan Lara - Projects",
                        description: "Explore Ivan Lara’s web projects, built with TypeScript, Vue, Nuxt, React, and Next.js.",
                        keywords: pageKeywords,
                    },
                },
            ],
            [
                "blog",
                {
                    title: "Blog",
                    subtitle: "",
                    description: "Notes on frontend development, software architecture and building for the web.",
                    meta: {
                        title: "Ivan Lara - Blog",
                        description: "Articles by Ivan Lara on Nuxt, frontend development, and software architecture.",
                        keywords: pageKeywords,
                    },
                },
            ],
            [
                "contact",
                {
                    title: "Get in touch",
                    subtitle: "Projects and engineering opportunities",
                    description: "For a project, an engineering opportunity, or a conversation about the web, start with an email.",
                    action: {
                        text: "Get in touch",
                        href: "/contact",
                    },
                    meta: {
                        title: "Contact Ivan Lara",
                        description: "Contact Ivan Lara about web development projects and software engineering opportunities.",
                        keywords: pageKeywords,
                    },
                },
            ],
        ]),
        blog: [],
    };
}
