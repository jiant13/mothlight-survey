// The Quiet Reach: every body Wick can reach, where it lies, and what surveying it gives back.
// Worth grows with distance from the carrier, and some finds point the way to the next light:
// the derelict names two signals, the first beacon names the second, the second names the Lantern.

export const SECTOR = { width: 7400, height: 4300 };

export const KIND_LABEL = {
  carrier: 'survey carrier',
  ice: 'ice moon',
  rock: 'rock world',
  gas: 'gas giant',
  lava: 'lava world',
  ocean: 'ocean world',
  glass: 'crystal world',
  derelict: 'derelict probe',
  relay: 'old relay',
  cache: 'miner’s cache',
  beacon: 'beacon',
  lantern: 'the source',
};

/**
 * Each body: where it is, how big and heavy, how it is first known (charted from the start,
 * sensed by its gravity, or found only by scan or a clue) and what a survey of it gives.
 */
export const BODIES = [
  {
    id: 'carrier', name: 'Long Patience', kind: 'carrier', x: 620, y: 2120, radius: 64, mass: 0,
    charted: true, seed: 11,
    survey: { verb: 'dock', title: 'Docked with the Long Patience', note: 'Tanks topped up. Carried data filed aboard.' },
  },
  {
    id: 'tess', name: 'Tess', kind: 'ice', x: 1460, y: 1480, radius: 58, mass: 9e5, charted: true, seed: 23,
    hue: 196, surface: 'tess',
    survey: { data: 60, fuel: 35, title: 'Brine vents on Tess', note: 'Geysers under the crust. Wick drinks from the vents.' },
  },
  {
    id: 'pell', name: 'Pell', kind: 'rock', x: 1882, y: 1838, radius: 84, mass: 1.6e6, charted: true, seed: 31,
    hue: 24,
    survey: { data: 70, title: 'Glass beads on Pell', note: 'Old impact basins strewn with green glass.' },
  },
  {
    id: 'orrin', name: 'Orrin', kind: 'gas', x: 2660, y: 2060, radius: 232, mass: 1.1e7, charted: true, seed: 47,
    hue: 32, ring: true,
    survey: { verb: 'skim', data: 90, fuel: 60, days: 2, title: 'Skimmed Orrin’s amber bands', note: 'Two days in the cloud tops. Tanks full of cold hydrogen.' },
  },
  {
    id: 'wisp', name: 'Wisp', kind: 'ice', x: 2466, y: 1602, radius: 34, mass: 3e5, seed: 53,
    hue: 210,
    survey: { data: 50, fuel: 30, title: 'Frost on Wisp', note: 'A moonlet of Orrin, snow over dark rock.' },
  },
  {
    id: 'saltmarsh', name: 'Saltmarsh', kind: 'derelict', x: 2260, y: 3380, radius: 26, mass: 0, scanOnly: true, seed: 61,
    survey: { data: 120, reveals: ['choir', 'beacon1'], title: 'The probe Saltmarsh', note: 'Lost a century ago. Its last log names two lights.' },
  },
  {
    id: 'choir', name: 'Old Choir', kind: 'relay', x: 3560, y: 880, radius: 30, mass: 0, scanOnly: true, seed: 67,
    survey: { data: 100, scanBoost: true, title: 'Old Choir still sings', note: 'Wick borrows the relay’s ears: scan range up by half.' },
  },
  {
    id: 'kiln', name: 'Kiln', kind: 'lava', x: 3660, y: 3160, radius: 112, mass: 2.4e6, seed: 71,
    hue: 12, surface: 'kiln',
    survey: { data: 140, title: 'Slag rivers of Kiln', note: 'Something was built here once. Land to look.' },
  },
  {
    id: 'cache', name: 'Kettle Cache', kind: 'cache', x: 4460, y: 2260, radius: 40, mass: 2e5, scanOnly: true, seed: 79,
    survey: { data: 80, maxFuel: 30, title: 'A sealed spare tank', note: 'A miner left it. Wick now carries 130 fuel.' },
  },
  {
    id: 'beacon1', name: 'First Light', kind: 'beacon', x: 4360, y: 1340, radius: 22, mass: 0, scanOnly: true, seed: 83,
    survey: { data: 160, reveals: ['beacon2', 'hollow'], title: 'First Light answers', note: 'It points deeper: a second lamp, and a sea under the Veil.' },
  },
  {
    id: 'hollow', name: 'Hollow', kind: 'ocean', x: 5360, y: 3260, radius: 128, mass: 3e6, scanOnly: true, seed: 89,
    hue: 168, surface: 'hollow',
    survey: { data: 220, fuel: 40, title: 'A warm sea under the Veil', note: 'Open water and moss-lit shallows. Rare as anything out here.' },
  },
  {
    id: 'beacon2', name: 'Second Light', kind: 'beacon', x: 5960, y: 1440, radius: 22, mass: 0, scanOnly: true, seed: 97,
    survey: { data: 200, reveals: ['lantern'], title: 'Second Light answers', note: 'Every lamp points the same way now. East, to the source.' },
  },
  {
    id: 'glass', name: 'Vitrine', kind: 'glass', x: 6320, y: 2640, radius: 66, mass: 1.2e6, seed: 101,
    hue: 280,
    survey: { data: 260, title: 'The crystal world Vitrine', note: 'A planet of glass that rings when the scan touches it.' },
  },
  {
    id: 'lantern', name: 'The Lantern', kind: 'lantern', x: 6860, y: 2060, radius: 150, mass: 0, scanOnly: true, seed: 107,
    survey: { data: 600, title: 'The Lantern', note: 'A ring of lamps around nothing at all, still burning.' },
  },
];

/** The Veil: a nebula that halves scan range inside it and hides Hollow. */
export const VEIL = { x: 5250, y: 3150, radius: 980 };

/** The belt of loose rock between the middle reach and the far one, painted, never solid. */
export const BELT = { fromX: 4000, toX: 4900, slant: -0.35, count: 260, seed: 4242 };

/** The direction the sector's star lights every body from, as a unit vector. */
export const STARLIGHT = { x: -0.72, y: -0.69 };

const byId = new Map(BODIES.map((body) => [body.id, body]));

export function bodyById(id) {
  return byId.get(id);
}

/** What surveying a body would give, as short parts for the prompt bar and the log. */
export function surveyGains(body, maxFuelNow) {
  const s = body.survey;
  const parts = [];
  if (s.fuel) parts.push(`+${s.fuel} fuel`);
  if (s.maxFuel) parts.push(`tank ${maxFuelNow + s.maxFuel}`);
  if (s.data) parts.push(`+${s.data} data`);
  if (s.scanBoost) parts.push('scan +50%');
  if (s.reveals) parts.push(`${s.reveals.length} new signal${s.reveals.length > 1 ? 's' : ''}`);
  if (s.days) parts.push(`${s.days} days`);
  return parts;
}
