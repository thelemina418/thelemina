// Lunar time: when the Deipnon (the local day of the new moon) and the full moon fall, and the phase between.
// Lunations follow Meeus, Astronomical Algorithms (2nd ed.), ch. 49, accurate to well under a minute.
// Runs in the browser too (the footer's lunar line), so it imports nothing.

const SYNODIC_MONTH = 29.530588861;
const EPOCH_JDE = 2451550.09766; // the new moon of 2000 Jan 6 (k = 0)
const DELTA_T_DAYS = 69 / 86400; // Terrestrial Time runs ~69 s ahead of UTC in the 2020s
const rad = (deg: number) => (deg * Math.PI) / 180;
const jdToDate = (jd: number) => new Date((jd - 2440587.5) * 86400000);
const dateToJd = (d: Date) => d.getTime() / 86400000 + 2440587.5;

const pad = (n: number) => String(n).padStart(2, '0');
/** A Date's local calendar day as `YYYY-MM-DD`. */
const localDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Periodic terms of ch. 49 as [coefficient, power of E, multiples of M, M', F, Ω], for new and for full moons.
type Term = [number, number, number, number, number, number];
const SHARED_TERMS: Term[] = [
  [-0.00111, 0, 0, 1, -2, 0],
  [-0.00057, 0, 0, 1, 2, 0],
  [0.00056, 1, 1, 2, 0, 0],
  [-0.00042, 0, 0, 3, 0, 0],
  [0.00042, 1, 1, 0, 2, 0],
  [0.00038, 1, 1, 0, -2, 0],
  [-0.00024, 1, -1, 2, 0, 0],
  [-0.00017, 0, 0, 0, 0, 1],
  [-0.00007, 0, 2, 1, 0, 0],
  [0.00004, 0, 0, 2, -2, 0],
  [0.00004, 0, 3, 0, 0, 0],
  [0.00003, 0, 1, 1, -2, 0],
  [0.00003, 0, 0, 2, 2, 0],
  [-0.00003, 0, 1, 1, 2, 0],
  [0.00003, 0, -1, 1, 2, 0],
  [-0.00002, 0, -1, 1, -2, 0],
  [-0.00002, 0, 1, 3, 0, 0],
  [0.00002, 0, 0, 4, 0, 0],
];
const lead = (c: number[]): Term[] => [
  [c[0], 0, 0, 1, 0, 0],
  [c[1], 1, 1, 0, 0, 0],
  [c[2], 0, 0, 2, 0, 0],
  [c[3], 0, 0, 0, 2, 0],
  [c[4], 1, -1, 1, 0, 0],
  [c[5], 1, 1, 1, 0, 0],
  [c[6], 2, 2, 0, 0, 0],
];
const NEW_TERMS = [...lead([-0.4072, 0.17241, 0.01608, 0.01039, 0.00739, -0.00514, 0.00208]), ...SHARED_TERMS];
const FULL_TERMS = [...lead([-0.40614, 0.17302, 0.01614, 0.01043, 0.00734, -0.00515, 0.00209]), ...SHARED_TERMS];

/** The moment of new moon number k (k = 0 is 2000 Jan 6), or of the full moon after it with k + 0.5. */
function lunation(k: number): Date {
  const T = k / 1236.85;
  const T2 = T * T, T3 = T2 * T, T4 = T3 * T;
  const jde = EPOCH_JDE + SYNODIC_MONTH * k + 0.00015437 * T2 - 0.00000015 * T3 + 0.00000000073 * T4;
  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  const M = rad(2.5534 + 29.1053567 * k - 0.0000014 * T2 - 0.00000011 * T3);
  const Mp = rad(201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4);
  const F = rad(160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4);
  const Om = rad(124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3);
  const sin = Math.sin;
  const terms = Number.isInteger(k) ? NEW_TERMS : FULL_TERMS;
  const periodic = terms.reduce((sum, [c, e, m, mp, f, om]) => sum + c * E ** e * sin(m * M + mp * Mp + f * F + om * Om), 0);

  // Planetary arguments: [coefficient, constant, rate per lunation].
  const planetary = [
    [0.000325, 299.77, 0.107408],
    [0.000165, 251.88, 0.016321],
    [0.000164, 251.83, 26.651886],
    [0.000126, 349.42, 36.412478],
    [0.00011, 84.66, 18.206239],
    [0.000062, 141.74, 53.303771],
    [0.00006, 207.14, 2.453732],
    [0.000056, 154.84, 7.30686],
    [0.000047, 34.52, 27.261239],
    [0.000042, 207.19, 0.121824],
    [0.00004, 291.34, 1.844379],
    [0.000037, 161.72, 24.198154],
    [0.000035, 239.56, 25.513099],
    [0.000023, 331.55, 3.592518],
  ].reduce((sum, [c, a, r], i) => sum + c * sin(rad(a + r * k - (i === 0 ? 0.009173 * T2 : 0))), 0);

  return jdToDate(jde + periodic + planetary - DELTA_T_DAYS);
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** The first lunation (offset 0: new moon, 0.5: full moon) on or after the start of `from`'s local day. */
function nextLunation(from: Date, offset: 0 | 0.5): Date {
  const dayStart = startOfDay(from);
  let k = Math.floor((dateToJd(dayStart) - EPOCH_JDE) / SYNODIC_MONTH) - 1;
  while (lunation(k + offset) < dayStart) k++;
  return lunation(k + offset);
}

/** The first new moon on or after the start of `from`'s local day. */
export function nextNewMoon(from: Date): Date {
  return nextLunation(from, 0);
}

/** The first full moon on or after the start of `from`'s local day. */
export function nextFullMoon(from: Date): Date {
  return nextLunation(from, 0.5);
}

/** The next Deipnon as a local `YYYY-MM-DD`: today, if today is one. */
export function nextDeipnon(from: Date): string {
  return localDay(nextNewMoon(from));
}

/** Whole local calendar days from `from`'s day to `to`'s day. */
function daysBetween(from: Date, to: Date): number {
  const a = startOfDay(from), b = startOfDay(to);
  return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
}

export type Phase =
  | 'dark moon'
  | 'waxing crescent'
  | 'first quarter'
  | 'waxing gibbous'
  | 'full moon'
  | 'waning gibbous'
  | 'last quarter'
  | 'waning crescent';

export interface LunarTime {
  phase: Phase;
  /** Set on the local day of the new moon (the Deipnon) or of the full moon. */
  tonight: 'deipnon' | 'full' | null;
  /** Whichever of the two comes next, after tonight's. */
  next: { kind: 'deipnon' | 'full'; day: string; inDays: number };
}

/** Where `now` stands in the lunar month, by local days. */
export function lunarTime(now: Date): LunarTime {
  const newMoon = nextNewMoon(now);
  const fullMoon = nextFullMoon(now);
  const today = localDay(now);
  const tonight = localDay(newMoon) === today ? 'deipnon' : localDay(fullMoon) === today ? 'full' : null;

  // The next event after tonight's: look from tomorrow for the one that was tonight.
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const upcoming = [
    { kind: 'deipnon' as const, at: tonight === 'deipnon' ? nextNewMoon(tomorrow) : newMoon },
    { kind: 'full' as const, at: tonight === 'full' ? nextFullMoon(tomorrow) : fullMoon },
  ].sort((a, b) => a.at.getTime() - b.at.getTime())[0];

  return {
    phase: phaseOf(now, newMoon, fullMoon, tonight),
    tonight,
    next: { kind: upcoming.kind, day: localDay(upcoming.at), inDays: daysBetween(now, upcoming.at) },
  };
}

function phaseOf(now: Date, newMoon: Date, fullMoon: Date, tonight: LunarTime['tonight']): Phase {
  if (tonight === 'deipnon') return 'dark moon';
  if (tonight === 'full') return 'full moon';
  const waxing = fullMoon < newMoon; // the full moon comes before the next new moon
  const target = waxing ? fullMoon : newMoon;
  // Quarters fall about a quarter of a month before the full or new moon; give each its own local day.
  const quarter = new Date(target.getTime() - (SYNODIC_MONTH / 4) * 86400000);
  if (localDay(quarter) === localDay(now)) return waxing ? 'first quarter' : 'last quarter';
  if (waxing) return now < quarter ? 'waxing crescent' : 'waxing gibbous';
  return now < quarter ? 'waning gibbous' : 'waning crescent';
}

/** The footer's line of lunar time, e.g. "waning crescent · Deipnon in 5 days". */
export function lunarLine(t: LunarTime): string {
  if (t.tonight === 'deipnon') return 'dark moon · Deipnon tonight';
  if (t.tonight === 'full') return 'full moon tonight';
  const what = t.next.kind === 'deipnon' ? 'Deipnon' : 'full moon';
  const when = t.next.inDays === 1 ? 'tomorrow' : `in ${t.next.inDays} days`;
  return `${t.phase} · ${what} ${when}`;
}
