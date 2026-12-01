// The Garden's files for scripts, outside Astro: approved drafts (and new Seeds) become files, and log files are read back into States.
import { parse } from 'yaml';
import { MEDIA, STATES, stateOf, validateEntry, type LogEvent, type Medium, type State } from './garden.ts';

export interface Draft {
  work?: string;
  text?: string;
  state?: State;
  waitingOn?: string;
}

export interface EntryFile {
  path: string;
  content: string;
}

/** A Log entry file as found on disk: its id (filename) and raw text. */
export interface LogFile {
  id: string;
  text: string;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Local date parts for `now`, with its UTC offset, as the site has always stamped entries. */
function stamp(now: Date) {
  const offset = -now.getTimezoneOffset();
  const tz = `${offset >= 0 ? '+' : '-'}${pad(Math.floor(Math.abs(offset) / 60))}:${pad(Math.abs(offset) % 60)}`;
  const day = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  return { day, time, tz };
}

export function localDay(now: Date): string {
  return stamp(now).day;
}

/** The file for one Log entry. Does not validate: see validateEntry and planEvening. */
export function renderEntry(draft: Draft, now: Date): EntryFile {
  const { day, time, tz } = stamp(now);
  const front = [`date: ${day}T${time}${tz}`];
  if (draft.work) front.push(`work: ${draft.work}`);
  if (draft.state) front.push(`state: ${draft.state}`);
  if (draft.waitingOn) front.push(`waitingOn: ${JSON.stringify(draft.waitingOn)}`);
  const text = draft.text?.trim();
  return {
    path: `src/content/log/${day}-${draft.work ?? 'note'}-${time.replaceAll(':', '')}.md`,
    content: `---\n${front.join('\n')}\n---\n${text ? `\n${text}\n` : ''}`,
  };
}

/** A Work named for the first time. It starts as a Seed, so it needs no State-changing entry. */
export interface Seed {
  id: string;
  title: string;
  summary: string;
  medium: Medium[];
}

export interface Evening {
  /** A Deipnon is the monthly review; everything else is an evening. */
  kind?: 'evening' | 'deipnon';
  plant?: Seed[];
  drafts: Draft[];
}

export type Plan = { ok: true; files: EntryFile[]; message: string } | { ok: false; problems: string[] };

/**
 * Everything an approved evening will write, and its one commit message.
 * Entries are stamped a second apart so they keep the order they were drafted in.
 */
export function planEvening(evening: Evening, garden: { works: readonly string[] }, now: Date): Plan {
  const plant = evening.plant ?? [];
  const works = [...garden.works, ...plant.map((s) => s.id)];
  const problems = [
    ...plant.flatMap((s, i) => seedProblems(s, garden.works).map((p) => `Seed ${i + 1}: ${p}`)),
    ...evening.drafts.flatMap((d, i) => {
      const problem = draftProblem(d, works);
      return problem ? [`Entry ${i + 1}: ${problem}`] : [];
    }),
  ];
  if (problems.length) return { ok: false, problems };
  const files = [
    ...plant.map((s) => renderSeed(s, now)),
    ...evening.drafts.map((d, i) => renderEntry(d, new Date(now.getTime() + i * 1000))),
  ];
  return { ok: true, files, message: `log: ${evening.kind === 'deipnon' ? 'Deipnon' : 'evening'} of ${localDay(now)}` };
}

function draftProblem(d: Draft, works: readonly string[]): string | null {
  if (d.work && !works.includes(d.work)) return `no Work called "${d.work}".`;
  if (d.state && !STATES.includes(d.state)) return `State must be one of: ${STATES.join(', ')}.`;
  if (!d.text?.trim() && !d.state) return 'say something, or change a State.';
  return validateEntry(d);
}

function renderSeed(seed: Seed, now: Date): EntryFile {
  const front = [
    `title: ${JSON.stringify(seed.title.trim())}`,
    `summary: ${JSON.stringify(seed.summary.trim())}`,
    `medium: [${seed.medium.join(', ')}]`,
    `planted: ${localDay(now)}`,
  ];
  return { path: `src/content/works/${seed.id}.md`, content: `---\n${front.join('\n')}\n---\n` };
}

function seedProblems(s: Seed, works: readonly string[]): string[] {
  const problems: string[] = [];
  if (works.includes(s.id)) problems.push(`there is already a Work called "${s.id}".`);
  else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.id)) problems.push('the id must be lowercase words joined by hyphens.');
  if (!s.title?.trim()) problems.push('it needs a title.');
  if (!s.summary?.trim()) problems.push('it needs a summary.');
  if (!s.medium?.length || !s.medium.every((m) => MEDIA.includes(m)))
    problems.push(`Medium must be some of: ${MEDIA.join(', ')}.`);
  return problems;
}

/** Each Work's current State, read straight from the log files' frontmatter (for scripts, outside Astro). */
export function gardenStates(workIds: readonly string[], logFiles: readonly LogFile[]) {
  const events = logFiles.map(readEvent);
  return workIds.map((work) => ({ work, ...stateOf(work, events) }));
}

function readEvent({ id, text }: LogFile): LogEvent {
  const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1];
  if (!front) throw new Error(`${id}: no frontmatter.`);
  const data = parse(front) ?? {};
  return { id, date: new Date(data.date), work: data.work, state: data.state, waitingOn: data.waitingOn };
}
