// The three worlds the rover can land on, each a strip of ground with its own sky, soil, gravity
// and three buried sites. What the sites hold tells the story of who lit the lamps.

export const SURFACES = {
  tess: {
    id: 'tess',
    world: 'Tess',
    sky: ['#0b1430', '#1f3a66', '#6d9cc8'],
    ground: ['#dff1ff', '#8fb6d6', '#3e5f84'],
    glow: null,
    hills: '#2b4a74',
    gravity: 260,
    battery: 34,
    terrain: { seed: 7, amplitude: 70, roughness: 0.004 },
    skyBody: { kind: 'gas', x: 0.78, y: 0.2, r: 90, color: '#e7b06c' },
    sites: [
      { x: 900, name: 'A frozen geyser vent', note: 'Brine still breathes under the ice.', data: 40 },
      { x: 1800, name: 'Blue brine crystals', note: 'Salt stacked in perfect hexagons.', data: 50 },
      { x: 2800, name: 'A buried survey stake', note: 'Someone marked this spot. The stake points east.', data: 70 },
    ],
  },
  kiln: {
    id: 'kiln',
    world: 'Kiln',
    sky: ['#12070a', '#3a1210', '#9a3a1c'],
    ground: ['#5a4038', '#2c1e1c', '#140c0d'],
    glow: '#ff7a3a',
    hills: '#2a1414',
    gravity: 340,
    battery: 30,
    terrain: { seed: 13, amplitude: 110, roughness: 0.006 },
    skyBody: { kind: 'star', x: 0.18, y: 0.18, r: 46, color: '#ffd9a0' },
    sites: [
      { x: 1000, name: 'A wall under the slag', note: 'Cut stone. The lamp-builders lived here.', data: 80 },
      { x: 2000, name: 'A glass-lined furnace', note: 'They melted sand into lenses.', data: 90 },
      { x: 3000, name: 'A carved lintel', note: 'Twelve lamps in a ring, carved above a door.', data: 110 },
    ],
  },
  hollow: {
    id: 'hollow',
    world: 'Hollow',
    sky: ['#120d2e', '#3b2a6e', '#5fb7b0'],
    ground: ['#8fe0a0', '#2f7d6a', '#123a3a'],
    glow: '#9dffcf',
    hills: '#2a3f5e',
    gravity: 300,
    battery: 32,
    terrain: { seed: 29, amplitude: 60, roughness: 0.0035 },
    skyBody: { kind: 'veil', x: 0.7, y: 0.22, r: 140, color: '#b49cff' },
    sites: [
      { x: 850, name: 'Moss that glows', note: 'The shallows light up when the rover rolls by.', data: 90 },
      { x: 1900, name: 'A spiral shell', note: 'Big as the rover, and humming.', data: 110 },
      { x: 2900, name: 'A drowned lamp', note: 'One of theirs, still warm under the water.', data: 140 },
    ],
  },
};

export const SURFACE_WIDTH = 3600;
export const LANDER_X = 320;
