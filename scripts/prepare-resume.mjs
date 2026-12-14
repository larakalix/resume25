import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, extname, resolve, sep } from 'node:path';
import { contentSettingsFromEnvironment, createContentRepositories } from '../src/infrastructure/content/content-service.ts';
import { formatResumeDate } from '../src/utils/resume-date.ts';

if (existsSync('.env')) process.loadEnvFile('.env');
const repositories = createContentRepositories(contentSettingsFromEnvironment(process.env));
const resume = await repositories.resume.getResume();

const { profile } = resume;
const text = [
    `${profile.name}\n${profile.headline}`,
    `${profile.location}${profile.openToRelocate ? ' | Open to relocate' : ''}\n${profile.email}\n${profile.phone}\n${profile.links.map(link => link.url).join('\n')}`,
    `PROFILE\n${profile.summary}`,
    `EXPERIENCE\n${resume.experience.map(role => [
        `${role.company} | ${role.location}${role.remote ? ' | Remote' : ''}`,
        role.role,
        `${formatResumeDate(role.startDate)} – ${role.endDate ? formatResumeDate(role.endDate) : 'Present'}`,
        ...role.highlights.map(item => `- ${item.text}`),
        `Technologies: ${role.technologies.join(', ')}`,
    ].join('\n')).join('\n\n')}`,
    `SKILLS\n${resume.skillGroups.map(group => `${group.label}: ${group.items.join(', ')}`).join('\n')}`,
    `EDUCATION\n${resume.education.map(item => `${item.institution}\n${item.qualification} | ${formatResumeDate(item.date)}\n${item.status}`).join('\n\n')}`,
    `CERTIFICATIONS\n${resume.certifications.map(item => `${item.issuer}\n${item.name} | ${formatResumeDate(item.date)}`).join('\n\n')}`,
    `LANGUAGES\n${resume.languages.map(item => `${item.name}: ${item.proficiency}`).join('\n')}`,
].join('\n\n') + '\n';
if (resume.downloads.text.startsWith('/') && !resume.downloads.text.startsWith('//')) {
    const publicDirectory = fileURLToPath(new URL('../public/', import.meta.url));
    const destination = resolve(publicDirectory, `.${resume.downloads.text}`);
    if (!destination.startsWith(publicDirectory.replace(/\/$/, '') + sep) || extname(destination) !== '.txt') throw new Error('The generated resume must use a .txt path within public/.');
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, text);
}

// Only the lightweight error-shell profile is bundled in the browser; pages use query DTOs.
const generated = new URL('../src/data/generated/', import.meta.url);
await mkdir(generated, { recursive: true });
await writeFile(new URL('profile.json', generated), JSON.stringify(profile, null, 2) + '\n');
