import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activityRecord, countDay, previousCentralDay, type RawRepo } from '../src/lib/activity.ts';

const empty: RawRepo = { commits: [], pulls: [], releases: [] };
const commit = (date: string, more: Partial<RawRepo['commits'][number]> = {}) => ({
  sha: date,
  date,
  author: 'thelemina418',
  message: 'Some work',
  ...more,
});

test('a commit at 23:30 Central falls on that Central day, not the next UTC day', () => {
  const raw = { ...empty, commits: [commit('2026-12-07T05:30:00Z')] }; // 23:30 CST on Dec 6
  assert.equal(countDay(raw, '2026-12-06').commits, 1);
  assert.equal(countDay(raw, '2026-12-07').commits, 0);
});

const dec6 = '2026-12-06T18:00:00Z';

test("bot commits and the Activity job's own commits don't count", () => {
  const raw = {
    ...empty,
    commits: [
      commit(dec6, { sha: 'human' }),
      commit(dec6, { sha: 'dependabot', author: 'dependabot[bot]' }),
      commit(dec6, { sha: 'job', author: 'github-actions[bot]', message: 'activity: 2026-12-05' }),
      commit(dec6, { sha: 'job-run-locally', message: 'activity: 2026-12-05' }),
    ],
  };
  assert.equal(countDay(raw, '2026-12-06').commits, 1);
});

test("in the site's repo, commits that only touch its content directory don't count", () => {
  const raw = {
    ...empty,
    commits: [
      commit(dec6, { sha: 'log', files: ['src/content/log/2026-12-06-note-210000.md'] }),
      commit(dec6, { sha: 'activity', files: ['src/content/activity/2026-12-05-lem-reader.json'] }),
      commit(dec6, { sha: 'mixed', files: ['src/content/log/a.md', 'src/pages/log.astro'] }),
      commit(dec6, { sha: 'code', files: ['src/lib/garden.ts'] }),
    ],
  };
  assert.equal(countDay(raw, '2026-12-06', { contentDir: 'src/content/' }).commits, 2);
  // Another repo's own src/content/ is its code, not the site's content.
  assert.equal(countDay(raw, '2026-12-06').commits, 4);
});

test('merged PRs and published releases on the day, as numbers, tags and URLs only', () => {
  const pr = (number: number, mergedAt: string | null, author = 'thelemina418') => ({
    number,
    url: `https://github.com/o/r/pull/${number}`,
    mergedAt,
    author,
  });
  const release = (tag: string, publishedAt: string | null, draft = false) => ({
    tag,
    url: `https://github.com/o/r/releases/tag/${tag}`,
    publishedAt,
    draft,
  });
  const raw: RawRepo = {
    commits: [],
    pulls: [
      pr(14, dec6),
      pr(12, '2026-12-06T09:00:00Z'),
      pr(13, null), // closed without merging
      pr(11, '2026-12-05T12:00:00Z'), // the day before
      pr(15, dec6, 'dependabot[bot]'),
    ],
    releases: [release('v0.3.0', dec6), release('v0.4.0', null, true), release('v0.2.0', '2026-11-30T12:00:00Z')],
  };
  assert.deepEqual(countDay(raw, '2026-12-06'), {
    commits: 0,
    pulls: [
      { number: 12, url: 'https://github.com/o/r/pull/12' },
      { number: 14, url: 'https://github.com/o/r/pull/14' },
    ],
    releases: [{ tag: 'v0.3.0', url: 'https://github.com/o/r/releases/tag/v0.3.0' }],
  });
});

const none = { commits: 0, pulls: [], releases: [] };

test('a quiet day writes no record', () => {
  assert.equal(activityRecord('lem-reader', '2026-12-06', [{ repo: 'thelemina418/lem-reader', ...none }]), null);
});

test("one record per Work per day, holding only each active repo's counts and links", () => {
  const record = activityRecord('thelemina-dev', '2026-12-06', [
    { repo: 'thelemina418/thelemina', commits: 4, pulls: [{ number: 14, url: 'https://github.com/thelemina418/thelemina/pull/14' }], releases: [] },
    { repo: 'thelemina418/other', ...none },
  ]);
  assert.deepEqual(record, {
    path: 'src/content/activity/2026-12-06-thelemina-dev.json',
    content: `{
  "date": "2026-12-06",
  "work": "thelemina-dev",
  "repos": [
    {
      "repo": "thelemina418/thelemina",
      "commits": 4,
      "pulls": [
        {
          "number": 14,
          "url": "https://github.com/thelemina418/thelemina/pull/14"
        }
      ],
      "releases": []
    }
  ]
}
`,
  });
});

test('counts carrying stray text are written without it', () => {
  const sneaky = { repo: 'o/r', commits: 1, message: 'Fix the thing', pulls: [{ number: 1, url: 'u', title: 'A title' }], releases: [{ tag: 'v1', url: 'u', body: 'Notes' }] };
  const content = activityRecord('w', '2026-12-06', [sneaky])!.content;
  assert.doesNotMatch(content, /Fix the thing|A title|Notes|message|title|body/);
});

test('the job gathers the previous Central day, in winter and in summer time', () => {
  assert.equal(previousCentralDay(new Date('2026-12-07T06:20:00Z')), '2026-12-06'); // 00:20 CST
  assert.equal(previousCentralDay(new Date('2026-07-07T05:20:00Z')), '2026-07-06'); // 00:20 CDT
  assert.equal(previousCentralDay(new Date('2026-03-01T06:20:00Z')), '2026-02-28');
});
