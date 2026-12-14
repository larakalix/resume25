import { contentConfig } from "~/config/content-config";
import localProfile from "~/data/generated/profile.json";
import type { SiteConfig, SiteContent } from '~/domain/content/models';

export const useContent = () => {
    const published = useNuxtData<SiteContent>('portfolio:site').data.value;
    const config: SiteConfig = published ? {
        app: published.app, navItems: published.navItems, socials: published.socials,
        contactLinks: published.contactLinks, pages: new Map(Object.entries(published.pages)), blog: [],
    } : contentConfig;
    const getPage = (key: string) => config.pages.get(key);

    return {
        config,
        profile: published?.profile ?? localProfile,
        getPage,
    };
};
