process.env.TZ = 'America/Chicago';

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gardenStates, planEvening, renderEntry } from '../src/lib/entries.ts';

const evening = new Date('2026-12-01T21:30:05-06:00');

test('a Log entry is written with a local, offset-stamped date', () => {
  assert.deepEqual(renderEntry({ work: 'flowsynth', text: 'Grid pulses now.' }, evening), {
    path: 'src/content/log/2026-12-01-flowsynth-213005.md',
    content: '---\ndate: 2026-12-01T21:30:05-06:00\nwork: flowsynth\n---\n\nGrid pulses now.\n',
  });
});

test('a State change carries its Waiting on note; a note with no Work is filed as a note', () => {
  assert.equal(
    renderEntry({ work: 'flowsynth', state: 'on-ice', waitingOn: 'a free weekend: "soon"' }, evening).content,
    '---\ndate: 2026-12-01T21:30:05-06:00\nwork: flowsynth\nstate: on-ice\nwaitingOn: "a free weekend: \\"soon\\""\n---\n',
  );
  assert.equal(renderEntry({ text: 'Rain all day.' }, evening).path, 'src/content/log/2026-12-01-note-213005.md');
});

const works = ['flowsynth', 'lem-reader'];

test("an evening's drafts become entries a second apart, in order, under one commit", () => {
  const plan = planEvening(
    { drafts: [{ work: 'flowsynth', text: 'Grid pulses now.' }, { work: 'lem-reader', state: 'living' }, { text: 'Rain.' }] },
    { works },
    evening,
  );
  assert.ok(plan.ok);
  assert.deepEqual(
    plan.files.map((f) => f.path),
    [
      'src/content/log/2026-12-01-flowsynth-213005.md',
      'src/content/log/2026-12-01-lem-reader-213006.md',
      'src/content/log/2026-12-01-note-213007.md',
    ],
  );
  assert.equal(plan.message, 'log: evening of 2026-12-01');
});

test('a batch with any bad draft plans nothing and names every problem', () => {
  const plan = planEvening(
    {
      drafts: [
        { work: 'flowsynth', text: 'Fine.' },
        { work: 'moonbook', text: 'Not a Work yet.' },
        { work: 'flowsynth', state: 'on-ice' },
        { work: 'lem-reader', text: '  ' },
        { work: 'flowsynth', state: 'dormant' as never },
      ],
    },
    { works },
    evening,
  );
  assert.ok(!plan.ok);
  assert.deepEqual(plan.problems, [
    'Entry 2: no Work called "moonbook".',
    'Entry 3: On ice needs a Waiting on note.',
    'Entry 4: say something, or change a State.',
    'Entry 5: State must be one of: seed, growing, living, on-ice, fallow, finished.',
  ]);
});

test('an evening can plant a new Seed, and its entries may name it', () => {
  const plan = planEvening(
    {
      plant: [{ id: 'moonbook', title: 'Moonbook', summary: 'A lunar calendar: "dark" first.', medium: ['code', 'art'] }],
      drafts: [{ work: 'moonbook', text: 'Sketched the dark moon view.' }],
    },
    { works },
    evening,
  );
  assert.ok(plan.ok);
  assert.deepEqual(plan.files[0], {
    path: 'src/content/works/moonbook.md',
    content:
      '---\ntitle: "Moonbook"\nsummary: "A lunar calendar: \\"dark\\" first."\nmedium: [code, art]\nplanted: 2026-12-01\n---\n',
  });
  assert.equal(plan.files[1].path, 'src/content/log/2026-12-01-moonbook-213005.md');
});

test('a Seed needs a fresh slug id, a title, a summary and a known Medium', () => {
  const plan = planEvening(
    {
      plant: [
        { id: 'flowsynth', title: 'Again', summary: 'Dup.', medium: ['code'] },
        { id: 'Moon Book', title: 'x', summary: 'x', medium: ['code'] },
        { id: 'moonbook', title: ' ', summary: '', medium: ['poetry' as never] },
      ],
      drafts: [],
    },
    { works },
    evening,
  );
  assert.ok(!plan.ok);
  assert.deepEqual(plan.problems, [
    'Seed 1: there is already a Work called "flowsynth".',
    'Seed 2: the id must be lowercase words joined by hyphens.',
    'Seed 3: it needs a title.',
    'Seed 3: it needs a summary.',
    'Seed 3: Medium must be some of: code, music, writing, video, art.',
  ]);
});

test('a Deipnon is committed as one', () => {
  const plan = planEvening({ kind: 'deipnon', drafts: [{ text: 'The dark moon walk.' }] }, { works }, evening);
  assert.ok(plan.ok);
  assert.equal(plan.message, 'log: Deipnon of 2026-12-01');
});

test("each Work's current State is read from the log files, however they were written", () => {
  const logFiles = [
    { id: '2026-11-23-flowsynth', text: '---\ndate: 2026-11-23T12:00:00-06:00\nwork: flowsynth\nstate: growing\n---\n' },
    renderEntry({ work: 'flowsynth', state: 'on-ice', waitingOn: 'a free weekend: soon' }, evening),
    { id: 'phone-edit', text: '---\r\ndate: 2026-12-02\r\nwork: flowsynth\r\n---\r\n\r\nA note, no State.\r\n' },
    { id: 'note', text: '---\ndate: 2026-12-03\n---\n\nRain.\n' },
  ].map((f) => ('path' in f ? { id: f.path, text: f.content } : f));
  assert.deepEqual(gardenStates(['flowsynth', 'lem-reader'], logFiles), [
    { work: 'flowsynth', state: 'on-ice', since: evening, waitingOn: 'a free weekend: soon' },
    { work: 'lem-reader', state: 'seed', since: null },
  ]);
});
