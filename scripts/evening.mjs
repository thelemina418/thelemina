#!/usr/bin/env node
// Publish an approved evening (or Deipnon): writes every entry, makes one commit, and pushes.
//
//   npm run evening -- <evening.json> [--dry-run] [--no-push] [--date 2026-12-01T21:15]
//
// --date backdates the batch to a local date and time, for an evening published late.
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
    date: { type: 'string' },
  },
});
const fail = (msg) => {
  console.error(msg);
  process.exit(1);
};

const [input] = positionals;
if (!input) fail('Usage: npm run evening -- <evening.json> [--dry-run] [--no-push] [--date YYYY-MM-DDTHH:MM]');
const evening = JSON.parse(readFileSync(input, 'utf8'));

let now = new Date();
if (values.date) {
  // A date and time with no offset is read as local time; a bare date means 9pm that evening.
  const at = /^\d{4}-\d{2}-\d{2}$/.test(values.date) ? `${values.date}T21:00` : values.date;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(at)) fail(`--date must look like 2026-12-01 or 2026-12-01T21:15, not ${values.date}.`);
  now = new Date(at);
  if (Number.isNaN(now.getTime())) fail(`--date ${values.date} is not a real date.`);
  if (now > new Date()) fail(`--date ${values.date} is in the future.`);
}
const plan = planEvening(evening, { works: listWorks() }, now);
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
