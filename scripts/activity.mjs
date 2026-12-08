#!/usr/bin/env node
// Gather one Central day's Activity for every Work that lists `repos:`, and write at most one
// record per Work (ADR 0004). Writes files only; the workflow commits them if anything changed.
//
//   GITHUB_TOKEN=... npm run activity                    # the previous Central day
//   GITHUB_TOKEN=... npm run activity -- --date 2026-12-06
//
// A private or missing repo is a warning and is skipped. Any other failure (rate limit, network,
// git) leaves that Work's record untouched and makes the run exit non-zero once every Work is done.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import {
  ACTIVITY_DIR,
  DAY_MS,
  activityCommitMessage,
  activityPath,
  activityRecord,
  countDay,
  previousCentralDay,
} from '../src/lib/activity.ts';
import { listWorkRepos } from './garden-files.mjs';

/** This site's own repo: commits that only touch its content directory don't count. */
const SITE_REPO = 'thelemina418/thelemina';
const CONTENT_DIR = 'src/content/';

const { values } = parseArgs({ options: { date: { type: 'string' } } });
const day = values.date || previousCentralDay(new Date());
if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(`${day}T00:00:00Z`))) {
  console.error(`--date must be YYYY-MM-DD, not "${day}".`);
  process.exit(1);
}

// A window a day wider than the Central day on each side; countDay keeps only the day itself.
const from = new Date(Date.parse(`${day}T00:00:00Z`) - DAY_MS).toISOString();
const to = new Date(Date.parse(`${day}T00:00:00Z`) + 2 * DAY_MS).toISOString();

/** The repo is private or missing: warn and skip it. */
class Skip extends Error {}

async function githubApi(path) {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      accept: 'application/vnd.github+json',
      'x-github-api-version': '2022-11-28',
      'user-agent': 'thelemina-activity',
      ...(process.env.GITHUB_TOKEN && { authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
    },
  });
  const rateLimited = res.status === 429 || res.headers.get('x-ratelimit-remaining') === '0';
  if (!rateLimited && [403, 404, 451].includes(res.status)) throw new Skip(`GitHub ${res.status} on ${path}`);
  if (!res.ok) throw new Error(`GitHub ${res.status} on ${path}`);
  return res.json();
}

/** Every page of a list, until `pastWindow(page)` says the rest is older than the window. */
async function allPages(path, pastWindow = () => false) {
  const all = [];
  for (let page = 1; page <= 10; page++) {
    const batch = await githubApi(`${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`);
    all.push(...batch);
    if (batch.length < 100 || pastWindow(batch)) break;
  }
  return all;
}

const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', maxBuffer: 1 << 26 });
const lines = (text) => text.split('\n').filter(Boolean);

/** `dependabot[bot]` and friends are known by their noreply address; people by their name. */
const authorOf = (name, email) => /\[bot\]@/.test(email) ? email.split('@')[0].replace(/^\d+\+/, '') : name;

/**
 * Commits that landed on the branch in the window, each dated by when it landed: a commit pushed
 * straight to the branch lands when it was committed; a merge lands its branch's commits at once.
 * Merge commits themselves aren't counted. Read from a blobless clone, so it's cheap and exact.
 */
function landedCommits(repo, branch, withFiles) {
  const dir = mkdtempSync(join(tmpdir(), 'activity-'));
  try {
    execFileSync('git', ['clone', '-q', '--bare', '--filter=blob:none', '--single-branch', '--branch', branch,
      `https://github.com/${repo}.git`, dir]);
    const landings = lines(git(dir, 'log', '--first-parent', '--format=%H %P%x09%cI', `--since=${from}`, `--until=${to}`, branch));
    return landings.flatMap((landing) => {
      const [shas, date] = landing.split('\t');
      const [sha, firstParent, ...merged] = shas.split(' ');
      const range = merged.length ? ['--no-merges', `${firstParent}..${sha}`] : ['-1', sha];
      return lines(git(dir, 'log', '--format=%H%x00%an%x00%ae%x00%s', ...range)).map((row) => {
        const [commitSha, name, email, message] = row.split('\0');
        return {
          sha: commitSha,
          date,
          author: authorOf(name, email),
          message, // only to recognise the job's own commits; never written
          files: withFiles ? lines(git(dir, 'diff-tree', '--no-commit-id', '--name-only', '-r', '--root', commitSha)) : undefined,
        };
      });
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function gather(repo) {
  const meta = await githubApi(`/repos/${repo}`);
  if (meta.private || meta.visibility !== 'public') throw new Skip('not public');
  const branch = meta.default_branch;
  const site = meta.full_name.toLowerCase() === SITE_REPO;

  const pulls = await allPages(
    `/repos/${repo}/pulls?state=closed&base=${encodeURIComponent(branch)}&sort=updated&direction=desc`,
    (batch) => batch.at(-1).updated_at < from,
  );
  const releases = await allPages(`/repos/${repo}/releases`);

  const raw = {
    commits: landedCommits(meta.full_name, branch, site),
    pulls: pulls.map((p) => ({ number: p.number, url: p.html_url, mergedAt: p.merged_at, author: p.user?.login ?? '' })),
    releases: releases.map((r) => ({ tag: r.tag_name, url: r.html_url, publishedAt: r.published_at, draft: r.draft })),
  };
  return { repo: meta.full_name, ...countDay(raw, day, site ? { contentDir: CONTENT_DIR } : {}) };
}

console.log(`Activity for ${day} (Central).`);
let written = 0;
let failed = 0;
for (const work of listWorkRepos()) {
  const repos = [];
  try {
    for (const repo of work.repos) {
      try {
        repos.push(await gather(repo));
      } catch (e) {
        if (!(e instanceof Skip)) throw e;
        // A private or missing repo never fails the run, and nothing from it is written.
        console.warn(`::warning::${work.id}: skipped ${repo} (${e.message})`);
      }
    }
  } catch (e) {
    failed++;
    console.error(`::error::${work.id}: left as it was, because gathering failed: ${e.message}`);
    continue;
  }
  const record = activityRecord(work.id, day, repos);
  if (!record) {
    // Nothing (any more): a repo gone private takes its Activity with it.
    const stale = activityPath(work.id, day);
    if (existsSync(stale)) {
      rmSync(stale);
      written++;
      console.log(`${work.id}: nothing now, removed ${stale}.`);
    } else console.log(`${work.id}: nothing.`);
    continue;
  }
  if (existsSync(record.path) && readFileSync(record.path, 'utf8') === record.content) {
    console.log(`${work.id}: unchanged.`);
    continue;
  }
  mkdirSync(ACTIVITY_DIR, { recursive: true });
  writeFileSync(record.path, record.content);
  written++;
  console.log(`${work.id}: wrote ${record.path}.`);
}
console.log(written ? `${written} record(s) changed.` : 'Nothing new.');

// In Actions, hand the workflow its commit message, so the job's own commits stay recognisable.
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `message=${activityCommitMessage(day)}\n`);
if (failed) process.exit(1);
