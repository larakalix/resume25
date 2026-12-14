import { createPortfolioQueries } from '../../application/content/portfolio-queries';
import { createContentRepositories, resolveContentSettings } from '../../infrastructure/content/content-service';

let activeKey = '';
let activeQueries: ReturnType<typeof createPortfolioQueries> | undefined;
function queries() {
    const config = useRuntimeConfig();
    const settings = resolveContentSettings({ provider: config.contentProvider, ...config.lemonade });
    const key = JSON.stringify(settings);
    if (!activeQueries || activeKey !== key) {
        activeQueries = createPortfolioQueries(createContentRepositories(settings));
        activeKey = key;
    }
    return activeQueries;
}
async function published<T>(read: () => Promise<T>): Promise<T> {
    try { return await read(); }
    catch { throw createError({ statusCode: 503, statusMessage: 'Portfolio content is temporarily unavailable' }); }
}
// Credentials and vendor errors remain on the server. All routes share one published source.
export const portfolioQueries = {
    getSite: () => published(() => queries().getSite()),
    getHome: () => published(() => queries().getHome()),
    getProfile: () => published(() => queries().getProfile()),
    getResume: () => published(() => queries().getResume()),
    listProjects: () => published(() => queries().listProjects()),
    listArticles: () => published(() => queries().listArticles()),
    getArticle: (slug: string) => published(() => queries().getArticle(slug)),
};
