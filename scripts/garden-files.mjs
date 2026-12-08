// Reading the Garden's content files from disk, for scripts.
import { readdirSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';

/** Every Work id, from src/content/works. */
export const listWorks = () =>
  readdirSync('src/content/works')
    .filter((f) => /\.mdx?$/.test(f))
    .map((f) => f.replace(/\.mdx?$/, ''))
    .sort();

/** Every Log entry file, as { id, text }. */
export const readLogFiles = () =>
  readdirSync('src/content/log')
    .filter((f) => f.endsWith('.md'))
    .map((f) => ({ id: f, text: readFileSync(`src/content/log/${f}`, 'utf8') }));

/** Every Work that opts in to Activity, with the repos it lists (`repos:` in its frontmatter). */
export const listWorkRepos = () =>
  readdirSync('src/content/works')
    .filter((f) => /\.mdx?$/.test(f))
    .map((f) => {
      const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(`src/content/works/${f}`, 'utf8'))?.[1] ?? '';
      return { id: f.replace(/\.mdx?$/, ''), repos: parse(front)?.repos ?? [] };
    })
    .filter((w) => w.repos.length > 0)
    .sort((a, b) => a.id.localeCompare(b.id));
