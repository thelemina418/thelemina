#!/usr/bin/env node
// Print whether today is the Deipnon, then every Work's current State.
//
//   npm run states
import { STATE_LABELS } from '../src/lib/garden.ts';
import { gardenStates, localDay } from '../src/lib/entries.ts';
import { nextDeipnon } from '../src/lib/moon.ts';
import { listWorks, readLogFiles } from './garden-files.mjs';

const now = new Date();
const deipnon = nextDeipnon(now);
console.log(deipnon === localDay(now) ? 'Today is the Deipnon.' : `Next Deipnon: ${deipnon}.`);

for (const s of gardenStates(listWorks(), readLogFiles())) {
  const since = s.since ? ` since ${s.since.toISOString().slice(0, 10)}` : '';
  const waiting = s.waitingOn ? ` (waiting on ${s.waitingOn})` : '';
  console.log(`${s.work}: ${STATE_LABELS[s.state]}${since}${waiting}`);
}
