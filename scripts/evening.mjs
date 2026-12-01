#!/usr/bin/env node
// Publish an approved evening (or Deipnon): writes every entry, makes one commit, and pushes.
//
//   npm run evening -- <evening.json> [--dry-run] [--no-push]
//
// The JSON is { kind?: "evening" | "deipnon", plant?: Seed[], drafts: Draft[] } (see src/lib/entries.ts).
// Nothing is written unless the whole batch is valid.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { planEvening } from '../src/lib/entries.ts';
import { listWorks } from './garden-files.mjs';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    'dry-run': { type: 'boolean', default: false },
    'no-push': { type: 'boolean', default: false },
  },
});
const fail = (msg) => {
  console.error(msg);
  process.exit(1);
};

const [input] = positionals;
if (!input) fail('Usage: npm run evening -- <evening.json> [--dry-run] [--no-push]');
const evening = JSON.parse(readFileSync(input, 'utf8'));

const plan = planEvening(evening, { works: listWorks() }, new Date());
if (!plan.ok) fail(plan.problems.join('\n'));
const taken = plan.files.filter((f) => existsSync(f.path)).map((f) => `${f.path} already exists.`);
if (taken.length) fail(taken.join('\n'));

for (const f of plan.files) {
  console.log(`${values['dry-run'] ? 'Would write' : 'Wrote'} ${f.path}`);
  if (values['dry-run']) console.log(f.content);
  else writeFileSync(f.path, f.content, { flag: 'wx' });
}
if (values['dry-run']) process.exit(0);

execFileSync('git', ['add', ...plan.files.map((f) => f.path)], { stdio: 'inherit' });
execFileSync('git', ['commit', '-q', '-m', plan.message, '--', ...plan.files.map((f) => f.path)], { stdio: 'inherit' });
console.log(`Committed: ${plan.message}`);
if (!values['no-push']) execFileSync('git', ['push', '-q'], { stdio: 'inherit' });
