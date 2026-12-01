#!/usr/bin/env node
// Print every Work's current State, for the Deipnon walk.
//
//   npm run states
import { STATE_LABELS } from '../src/lib/garden.ts';
import { gardenStates } from '../src/lib/entries.ts';
import { listWorks, readLogFiles } from './garden-files.mjs';

for (const s of gardenStates(listWorks(), readLogFiles())) {
  const since = s.since ? ` since ${s.since.toISOString().slice(0, 10)}` : '';
  const waiting = s.waitingOn ? ` (waiting on ${s.waitingOn})` : '';
  console.log(`${s.work}: ${STATE_LABELS[s.state]}${since}${waiting}`);
}
