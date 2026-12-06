// Seeded randomness, so every painted planet, star and surface comes out the same on each load.

/** A seeded generator (mulberry32) returning floats in [0, 1). */
export function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function between(rand, low, high) {
  return low + rand() * (high - low);
}

export function pickOne(rand, list) {
  return list[Math.floor(rand() * list.length)];
}

/** Smooth 1D value noise over a seeded lattice, for terrain lines and gas bands. */
export function makeNoise1D(seed, cells = 256) {
  const rand = seededRandom(seed);
  const lattice = Array.from({ length: cells }, () => rand());
  return function noise(x) {
    const i = Math.floor(x);
    const f = x - i;
    const a = lattice[((i % cells) + cells) % cells];
    const b = lattice[(((i + 1) % cells) + cells) % cells];
    const s = f * f * (3 - 2 * f);
    return a + (b - a) * s;
  };
}
