#!/usr/bin/env node
// Gather one Central day's Activity for every Work that lists `repos:`, and write at most one
// record per Work (ADR 0004). Writes files only; the workflow commits them if anything changed.
//
//   GITHUB_TOKEN=... npm run activity                    # the previous Central day
//   GITHUB_TOKEN=... npm run activity -- --date 2026-12-06
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { parse } from 'yaml';
import { activityCommitMessage, activityRecord, countDay, previousCentralDay } from '../src/lib/activity.ts';

/** This site's own repo: commits that only touch its content directory don't count. */
const SITE_REPO = 'thelemina418/thelemina';
const CONTENT_DIR = 'src/content/';
const DAY_MS = 24 * 60 * 60 * 1000;

const { values } = parseArgs({ options: { date: { type: 'string' } } });
const day = values.date || previousCentralDay(new Date());
if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(`${day}T00:00:00Z`))) {
  console.error(`--date must be YYYY-MM-DD, not "${day}".`);
  process.exit(1);
}

// A window a day wider than the Central day on each side; countDay keeps only the day itself.
const from = new Date(Date.parse(`${day}T00:00:00Z`) - DAY_MS);
const to = new Date(Date.parse(`${day}T00:00:00Z`) + 2 * DAY_MS);

class Skip extends Error {}

async function gh(path) {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      accept: 'application/vnd.github+json',
      'x-github-api-version': '2022-11-28',
      'user-agent': 'thelemina-activity',
      ...(process.env.GITHUB_TOKEN && { authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
    },
  });
  if (res.status === 404 || res.status === 403 || res.status === 451) throw new Skip(`${res.status} on ${path}`);
  if (!res.ok) throw new Error(`GitHub ${res.status} on ${path}`);
  return res.json();
}

/** Pages until `done(page)` says the rest is out of the window, or the results run out. */
async function pages(path, done = () => false, max = 10) {
  const all = [];
  for (let page = 1; page <= max; page++) {
    const batch = await gh(`${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`);
    all.push(...batch);
    if (batch.length < 100 || done(batch)) break;
  }
  return all;
}

async function gather(repo) {
  const meta = await gh(`/repos/${repo}`);
  if (meta.private || meta.visibility !== 'public') throw new Skip('not public');
  const branch = encodeURIComponent(meta.default_branch);
  const site = repo.toLowerCase() === SITE_REPO;

  const commits = await pages(
    `/repos/${repo}/commits?sha=${branch}&since=${from.toISOString()}&until=${to.toISOString()}`,
  );
  const pulls = await pages(
    `/repos/${repo}/pulls?state=closed&base=${branch}&sort=updated&direction=desc`,
    (batch) => Date.parse(batch.at(-1).updated_at) < from.getTime(),
  );
  const releases = await pages(`/repos/${repo}/releases`, () => false, 2);

  const raw = {
    commits: await Promise.all(
      commits.map(async (c) => ({
        sha: c.sha,
        date: c.commit.committer?.date ?? c.commit.author?.date,
        author: c.author?.login ?? c.commit.author?.name ?? '',
        message: c.commit.message, // only to recognise the job's own commits; never written
        files: site ? (await gh(`/repos/${repo}/commits/${c.sha}`)).files?.map((f) => f.filename) : undefined,
      })),
    ),
    pulls: pulls.map((p) => ({ number: p.number, url: p.html_url, mergedAt: p.merged_at, author: p.user?.login ?? '' })),
    releases: releases.map((r) => ({ tag: r.tag_name, url: r.html_url, publishedAt: r.published_at, draft: r.draft })),
  };
  return { repo: meta.full_name, ...countDay(raw, day, site ? { contentDir: CONTENT_DIR } : {}) };
}

const works = readdirSync('src/content/works')
  .filter((f) => /\.mdx?$/.test(f))
  .map((f) => {
    const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(`src/content/works/${f}`, 'utf8'))?.[1] ?? '';
    return { id: f.replace(/\.mdx?$/, ''), repos: parse(front)?.repos ?? [] };
  })
  .filter((w) => w.repos.length > 0);

console.log(`Activity for ${day} (Central).`);
let written = 0;
for (const work of works) {
  const repos = [];
  for (const repo of work.repos) {
    try {
      repos.push(await gather(repo));
    } catch (e) {
      // A private, missing or unreachable repo never fails the run, and nothing from it is written.
      console.warn(`::warning::${work.id}: skipped ${repo} (${e instanceof Skip ? e.message : e})`);
    }
  }
  const record = activityRecord(work.id, day, repos);
  if (!record) {
    console.log(`${work.id}: nothing.`);
    continue;
  }
  if (existsSync(record.path) && readFileSync(record.path, 'utf8') === record.content) {
    console.log(`${work.id}: unchanged.`);
    continue;
  }
  mkdirSync('src/content/activity', { recursive: true });
  writeFileSync(record.path, record.content);
  written++;
  console.log(`${work.id}: wrote ${record.path}.`);
}
console.log(written ? `${written} record(s) written.` : 'Nothing new.');

// In Actions, hand the workflow its commit message, so the job's own commits stay recognisable.
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `message=${activityCommitMessage(day)}\n`);
