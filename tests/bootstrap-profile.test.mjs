import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const json = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const resume = await json('../src/content/resume.json');

test('generated bootstrap profile matches the resume without shipping achievements', async () => {
    assert.deepEqual(await json('../src/data/generated/profile.json'), resume.profile);
});
