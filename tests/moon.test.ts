process.env.TZ = 'America/Chicago';

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextDeipnon, nextNewMoon } from '../src/lib/moon.ts';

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
