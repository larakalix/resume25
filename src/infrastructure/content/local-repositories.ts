import type { ContentRepositories } from '../../domain/content/repositories.ts';
import { projects } from '../../data/projects.ts';
import { posts } from '../../data/posts.ts';
import { resume } from '../../data/resume.ts';
import { createContentConfig } from '../../config/create-content-config.ts';
import { createSnapshotRepositories } from './snapshot-repositories.ts';

/** Bundled portfolio content uses the same validation as the published CMS source. Server-only composition. */
export function createLocalRepositories(): ContentRepositories {
    return createSnapshotRepositories({ projects, posts, resume, config: createContentConfig({ profile: resume.profile }) });
}
