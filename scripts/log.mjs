#!/usr/bin/env node
// Post a Log entry: writes the file, commits it, and pushes.
//
//   npm run log -- <work|-> "what happened" [--state <state>] [--waiting "what it waits on"] [--no-push]
//
// Use "-" for a note that belongs to no Work.
import { existsSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { STATES, validateEntry } from '../src/lib/garden.ts';
import { renderEntry } from '../src/lib/entries.ts';

const usage = 'Usage: npm run log -- <work|-> "text" [--state <state>] [--waiting "..."] [--no-push]';
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    state: { type: 'string' },
    waiting: { type: 'string' },
    'no-push': { type: 'boolean', default: false },
  },
});
const fail = (msg) => {
  console.error(`${msg}\n${usage}`);
  process.exit(1);
};

const [workArg, ...rest] = positionals;
const text = rest.join(' ').trim();
if (!workArg) fail('Name a Work (or "-").');
const work = workArg === '-' ? undefined : workArg;
if (work && !['md', 'mdx'].some((ext) => existsSync(`src/content/works/${work}.${ext}`))) {
  fail(`No Work called "${work}" in src/content/works/.`);
}
const state = values.state;
if (state && !STATES.includes(state)) fail(`State must be one of: ${STATES.join(', ')}.`);
const problem = validateEntry({ work, state, waitingOn: values.waiting });
if (problem) fail(problem);
if (!text && !state) fail('Say something, or change a State.');

const { path: file, content } = renderEntry({ work, text, state, waitingOn: values.waiting }, new Date());
writeFileSync(file, content, { flag: 'wx' });
console.log(`Wrote ${file}`);

const subject = text.split('\n')[0].slice(0, 60) || `${work} → ${state}`;
execFileSync('git', ['add', file], { stdio: 'inherit' });
execFileSync('git', ['commit', '-q', '-m', `log(${work ?? 'note'}): ${subject}`], { stdio: 'inherit' });
if (!values['no-push']) execFileSync('git', ['push', '-q'], { stdio: 'inherit' });
