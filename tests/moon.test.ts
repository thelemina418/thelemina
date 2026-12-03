process.env.TZ = 'America/Chicago';

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lunarLine, lunarTime, nextDeipnon, nextFullMoon, nextNewMoon } from '../src/lib/moon.ts';

test("the new moon lands within two minutes of Meeus's worked example (1977 Feb 18, 03:37 TD)", () => {
  const moon = nextNewMoon(new Date('1977-02-15T12:00:00Z'));
  const off = Math.abs(moon.getTime() - Date.parse('1977-02-18T03:37:42Z'));
  assert.ok(off < 2 * 60_000, `off by ${off / 1000}s`);
});

test('the Deipnon is the local day of the new moon', () => {
  // The 2026 annular (Feb 17, 12:01 UTC) and total (Aug 12, 17:37 UTC) solar eclipses.
  assert.equal(nextDeipnon(new Date('2026-02-01T12:00:00-06:00')), '2026-02-17');
  assert.equal(nextDeipnon(new Date('2026-08-01T12:00:00-05:00')), '2026-08-12');
  // Dec 9, 00:52 UTC is still Dec 8 in Thelemina's evening: the launch Deipnon.
  assert.equal(nextDeipnon(new Date('2026-12-01T21:00:00-06:00')), '2026-12-08');
});

test('on the Deipnon itself, the next Deipnon is today, all day', () => {
  assert.equal(nextDeipnon(new Date('2026-12-08T00:05:00-06:00')), '2026-12-08');
  assert.equal(nextDeipnon(new Date('2026-12-08T23:55:00-06:00')), '2026-12-08');
  assert.match(nextDeipnon(new Date('2026-12-09T00:05:00-06:00')), /^2027-01-/);
});

test('full moons land within five minutes of the 2026 lunar eclipses', () => {
  // Total eclipse: full moon 2026 Mar 3, 11:38 UTC. Partial eclipse: full moon 2026 Aug 28, 04:18 UTC.
  for (const [from, at] of [
    ['2026-02-20T12:00:00Z', '2026-03-03T11:38:00Z'],
    ['2026-08-15T12:00:00Z', '2026-08-28T04:18:00Z'],
  ]) {
    const off = Math.abs(nextFullMoon(new Date(from)).getTime() - Date.parse(at));
    assert.ok(off < 5 * 60_000, `${at}: off by ${off / 1000}s`);
  }
});

test('lunar time counts to whichever of Deipnon and full moon is next', () => {
  const t = lunarTime(new Date('2026-12-03T20:00:00-06:00'));
  assert.equal(t.phase, 'waning crescent');
  assert.equal(t.tonight, null);
  assert.deepEqual(t.next, { kind: 'deipnon', day: '2026-12-08', inDays: 5 });
  assert.equal(lunarLine(t), 'waning crescent · Deipnon in 5 days');
  assert.equal(lunarLine(lunarTime(new Date('2026-12-07T09:00:00-06:00'))), 'waning crescent · Deipnon tomorrow');
});

test('on the night itself, the line says so and counts past it', () => {
  const deipnon = lunarTime(new Date('2026-12-08T21:00:00-06:00'));
  assert.equal(deipnon.tonight, 'deipnon');
  assert.equal(lunarLine(deipnon), 'dark moon · Deipnon tonight');
  assert.equal(deipnon.next.kind, 'full');
  assert.equal(deipnon.next.day, '2026-12-23');

  // 2026 Dec 24, 01:28 UTC is the evening of Dec 23 in Chicago.
  const full = lunarTime(new Date('2026-12-23T08:00:00-06:00'));
  assert.equal(full.tonight, 'full');
  assert.equal(lunarLine(full), 'full moon tonight');
  assert.equal(full.next.kind, 'deipnon');
  assert.match(full.next.day, /^2027-01-/);
});

test('the quarters get their own day', () => {
  // Last quarter: 2026 Dec 1, 06:09 UTC, the small hours of Dec 1 in Chicago.
  assert.equal(lunarTime(new Date('2026-12-01T12:00:00-06:00')).phase, 'last quarter');
  // First quarter: 2026 Dec 17, 05:43 UTC, the evening of Dec 16 in Chicago.
  assert.equal(lunarTime(new Date('2026-12-16T12:00:00-06:00')).phase, 'first quarter');
  assert.equal(lunarTime(new Date('2026-12-14T12:00:00-06:00')).phase, 'waxing crescent');
  assert.equal(lunarTime(new Date('2026-12-20T12:00:00-06:00')).phase, 'waxing gibbous');
});
