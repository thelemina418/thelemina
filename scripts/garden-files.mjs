// Reading the Garden's content files from disk, for scripts.
import { readdirSync, readFileSync } from 'node:fs';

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
