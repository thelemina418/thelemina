// When the Deipnon falls: the local day of the new moon.
// New moons follow Meeus, Astronomical Algorithms (2nd ed.), ch. 49, accurate to well under a minute.
import { localDay } from './entries.ts';

const SYNODIC_MONTH = 29.530588861;
const EPOCH_JDE = 2451550.09766; // the new moon of 2000 Jan 6 (k = 0)
const DELTA_T_DAYS = 69 / 86400; // Terrestrial Time runs ~69 s ahead of UTC in the 2020s
const rad = (deg: number) => (deg * Math.PI) / 180;
const jdToDate = (jd: number) => new Date((jd - 2440587.5) * 86400000);
const dateToJd = (d: Date) => d.getTime() / 86400000 + 2440587.5;

/** The moment of new moon number k (k = 0 is 2000 Jan 6). */
function newMoon(k: number): Date {
  const T = k / 1236.85;
  const T2 = T * T, T3 = T2 * T, T4 = T3 * T;
  const jde = EPOCH_JDE + SYNODIC_MONTH * k + 0.00015437 * T2 - 0.00000015 * T3 + 0.00000000073 * T4;
  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  const M = rad(2.5534 + 29.1053567 * k - 0.0000014 * T2 - 0.00000011 * T3);
  const Mp = rad(201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4);
  const F = rad(160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4);
  const Om = rad(124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3);
  const sin = Math.sin;

  const periodic =
    -0.4072 * sin(Mp) +
    0.17241 * E * sin(M) +
    0.01608 * sin(2 * Mp) +
    0.01039 * sin(2 * F) +
    0.00739 * E * sin(Mp - M) -
    0.00514 * E * sin(Mp + M) +
    0.00208 * E * E * sin(2 * M) -
    0.00111 * sin(Mp - 2 * F) -
    0.00057 * sin(Mp + 2 * F) +
    0.00056 * E * sin(2 * Mp + M) -
    0.00042 * sin(3 * Mp) +
    0.00042 * E * sin(M + 2 * F) +
    0.00038 * E * sin(M - 2 * F) -
    0.00024 * E * sin(2 * Mp - M) -
    0.00017 * sin(Om) -
    0.00007 * sin(Mp + 2 * M) +
    0.00004 * sin(2 * Mp - 2 * F) +
    0.00004 * sin(3 * M) +
    0.00003 * sin(Mp + M - 2 * F) +
    0.00003 * sin(2 * Mp + 2 * F) -
    0.00003 * sin(Mp + M + 2 * F) +
    0.00003 * sin(Mp - M + 2 * F) -
    0.00002 * sin(Mp - M - 2 * F) -
    0.00002 * sin(3 * Mp + M) +
    0.00002 * sin(4 * Mp);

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

/** The first new moon on or after the start of `from`'s local day. */
export function nextNewMoon(from: Date): Date {
  const dayStart = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  let k = Math.floor((dateToJd(dayStart) - EPOCH_JDE) / SYNODIC_MONTH) - 1;
  while (newMoon(k) < dayStart) k++;
  return newMoon(k);
}

/** The next Deipnon as a local `YYYY-MM-DD`: today, if today is one. */
export function nextDeipnon(from: Date): string {
  return localDay(nextNewMoon(from));
}
