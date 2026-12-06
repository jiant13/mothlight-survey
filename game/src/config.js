// Shared numbers for the whole game: the canvas, the mission's budget of fuel and days, the
// ship's handling, and the interface palette and type scale. The interface sits on an 8px grid.

export const VIEW = { width: 1280, height: 800 };
export const GRID = 8;

/** The mission budget: the carrier leaves the Quiet Reach when the days run out. */
export const MISSION = {
  days: 36,
  daySeconds: 6,
  surveyDays: 1,
  skimDays: 2,
  towDays: 6,
};

/** How the survey moth Wick handles: thrust and drift, no friction in the dark. */
export const SHIP = {
  thrust: 210,
  turnRate: 3.4,
  maxSpeed: 560,
  burnPerSecond: 7,
  fuelMax: 100,
  lowFuel: 25,
};

export const SCAN = {
  range: 950,
  boostedRange: 1450,
  cooldown: 2.2,
  ringSpeed: 1500,
  senseRange: 2300,
};

export const SURVEY = { reach: 150, maxRelativeSpeed: 150 };

export const PALETTE = {
  space: '#04060d',
  ink: '#e9edf7',
  muted: '#8f99b5',
  faint: '#5b6482',
  panel: 'rgba(9, 13, 26, 0.82)',
  panelEdge: 'rgba(150, 172, 230, 0.22)',
  amber: '#ffb648',
  amberSoft: 'rgba(255, 182, 72, 0.18)',
  teal: '#5fe6d2',
  tealSoft: 'rgba(95, 230, 210, 0.16)',
  rose: '#ff6f7d',
  violet: '#b49cff',
  lime: '#b8f06a',
};

export const FONT = {
  ui: '"Segoe UI", system-ui, -apple-system, sans-serif',
  mono: 'Consolas, "Cascadia Mono", "SF Mono", ui-monospace, monospace',
};

/** A canvas font string on the game's type scale. */
export function font(size, weight = 600, family = FONT.ui) {
  return `${weight} ${size}px ${family}`;
}
