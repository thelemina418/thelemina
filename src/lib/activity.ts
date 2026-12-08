// Activity: the automated daily record of a Work's public repos (ADR 0004).
// Kept free of I/O and Astro, so the counting rules can be tested and reused by the job.

/** Activity days are calendar days in Central time. */
export const ACTIVITY_TIME_ZONE = 'America/Chicago';

/** One repo's raw GitHub data, normalised by the job. Messages are read only to filter, never kept. */
export interface RawRepo {
  commits: { sha: string; date: string; author: string; message: string; files?: string[] }[];
  pulls: { number: number; url: string; mergedAt: string | null; author: string }[];
  releases: { tag: string; url: string; publishedAt: string | null; draft: boolean }[];
}

export interface RepoCounts {
  commits: number;
  pulls: { number: number; url: string }[];
  releases: { tag: string; url: string }[];
}

/** A repo is named `owner/name`. */
export const REPO_PATTERN = /^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/;

/** Every commit the Activity job makes starts with this, so the job never counts its own work. */
export const ACTIVITY_COMMIT_PREFIX = 'activity: ';

/** The job's commit message for one day's Activity. */
export const activityCommitMessage = (day: string) => `${ACTIVITY_COMMIT_PREFIX}${day}`;

/** Any `[bot]` login or name, e.g. `dependabot[bot]` or `github-actions[bot]`. */
export const isBot = (author: string) => /\[bot\]$/i.test(author.trim());

const centralFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: ACTIVITY_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** The Central calendar day (YYYY-MM-DD) an instant falls on. */
export const centralDay = (at: Date | string): string => centralFormat.format(new Date(at));

/** The Central day before the one `now` falls on: what the nightly job gathers. */
export function previousCentralDay(now: Date): string {
  const today = new Date(`${centralDay(now)}T12:00:00Z`);
  return new Date(today.getTime() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export interface CountOptions {
  /** The site's content directory (Log and Activity data). Commits touching only it don't count. */
  contentDir?: string;
}

/** One repo's Activity on one Central day, with the ADR 0004 exclusions applied. */
export function countDay(raw: RawRepo, day: string, { contentDir }: CountOptions = {}): RepoCounts {
  const onDay = (at: string | null) => at !== null && centralDay(at) === day;
  const contentOnly = (files: string[] = []) =>
    contentDir !== undefined && files.length > 0 && files.every((f) => f.startsWith(contentDir));
  return {
    commits: raw.commits.filter(
      (c) =>
        onDay(c.date) &&
        !isBot(c.author) &&
        !c.message.startsWith(ACTIVITY_COMMIT_PREFIX) &&
        !contentOnly(c.files),
    ).length,
    pulls: raw.pulls
      .filter((p) => onDay(p.mergedAt) && !isBot(p.author))
      .map(({ number, url }) => ({ number, url }))
      .sort((a, b) => a.number - b.number),
    releases: raw.releases
      .filter((r) => !r.draft && onDay(r.publishedAt))
      .map(({ tag, url }) => ({ tag, url }))
      .sort((a, b) => a.tag.localeCompare(b.tag)),
  };
}

export interface RepoActivity extends RepoCounts {
  /** `owner/name`. */
  repo: string;
}

export interface ActivityFile {
  path: string;
  content: string;
}

export const ACTIVITY_DIR = 'src/content/activity';

const hasActivity = (r: RepoCounts) => r.commits > 0 || r.pulls.length > 0 || r.releases.length > 0;

/**
 * The one Activity record for a Work on a Central day, or null if nothing happened.
 * Fields are copied one by one so no prose can ride along, and the output is deterministic,
 * so gathering the same day twice writes the same bytes.
 */
export function activityRecord(work: string, day: string, repos: readonly RepoActivity[]): ActivityFile | null {
  const active = repos.filter(hasActivity).map((r) => ({
    repo: r.repo,
    commits: r.commits,
    pulls: r.pulls.map((p) => ({ number: p.number, url: p.url })),
    releases: r.releases.map((rel) => ({ tag: rel.tag, url: rel.url })),
  }));
  if (!active.length) return null;
  return {
    path: `${ACTIVITY_DIR}/${day}-${work}.json`,
    content: `${JSON.stringify({ date: day, work, repos: active }, null, 2)}\n`,
  };
}
