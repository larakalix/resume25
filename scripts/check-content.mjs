import { existsSync } from 'node:fs';
import { createPortfolioQueries } from '../src/application/content/portfolio-queries.ts';
import { ContentConfigurationError, contentSettingsFromEnvironment, createContentRepositories } from '../src/infrastructure/content/content-service.ts';

if (existsSync('.env')) process.loadEnvFile('.env');
try {
    const settings = contentSettingsFromEnvironment(process.env);
    const queries = createPortfolioQueries(createContentRepositories(settings));
    const [site, home, resume, articles, projects] = await Promise.all([
        queries.getSite(), queries.getHome(), queries.getResume(), queries.listArticles(), queries.listProjects(),
    ]);
    console.log(settings.provider === 'lemonade' ? 'Lemonade published content validated.' : 'Local content validated. Lemonade is not selected.');
    console.log(JSON.stringify({ provider: settings.provider, pages: Object.keys(site.pages).length, projects: projects.length, articles: articles.length, roles: resume.experience.length, featured: home.projects.map(project => project.name) }, null, 2));
} catch (error) {
    console.error(error instanceof ContentConfigurationError ? error.message : 'Content check failed. Check the delivery key, model permissions, published entries and references. No credentials have been printed.');
    process.exitCode = 1;
}
