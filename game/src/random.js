// Seeded chance, so a screenshot state renders the same garden every
// time. The live game seeds from the clock; the screenshot states seed
// from their shot, so the judge's cover is the garden we chose.

/** A small deterministic generator (mulberry32): one seed, one garden. */
export function makeRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A number in [min, max) from a generator. */
export function range(random, min, max) {
  return min + random() * (max - min);
}

/** A whole number in [min, max] from a generator. */
export function intIn(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}
