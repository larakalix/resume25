const featuredProjects = [
    { id: 'cm9xsg6r6000208ky665y9123', name: 'booqself' },
    { id: 'lemonade-cms', name: 'lemonade cms' },
] as const;

interface IdentifiedProject { id: string; name: string }

function projectPriority(project: IdentifiedProject): number {
    const byId = featuredProjects.findIndex(featured => featured.id === project.id);
    if (byId >= 0) return byId;
    // External CMS entries can have their own IDs; only exact names identify these projects.
    const name = project.name.trim().toLowerCase();
    const byName = featuredProjects.findIndex(featured => featured.name === name);
    return byName >= 0 ? byName : featuredProjects.length;
}

/** Stable ordering keeps source order within each priority and never mutates repository data. */
export function orderProjects<T extends IdentifiedProject>(projects: readonly T[]): T[] {
    return [...projects].sort((a, b) => projectPriority(a) - projectPriority(b));
}
