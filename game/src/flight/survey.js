// What Wick can do beside a body: survey it from orbit, skim a gas giant, land the rover, dock
// with the carrier, or call the carrier's tug when the tanks run dry. Each costs days.
import { MISSION, SCAN, SURVEY } from '../config.js';
import { distance } from '../core/vector.js';
import { BODIES, surveyGains } from '../world/sector.js';
import { KNOWS, fileData, knows, learn, writeLog } from '../mission/missionState.js';
import { speedOf } from './ship.js';

const KICKER = {
  lantern: 'SOURCE FOUND',
  beacon: 'SIGNAL DECODED',
  derelict: 'DERELICT RECOVERED',
  relay: 'RELAY RESTORED',
  cache: 'CACHE OPENED',
};

/**
 * The body Wick could act on now, the verb it would be, and whether it is ready: in reach,
 * scanned first, and slow enough to hold an orbit. Null when nothing is in reach.
 */
export function nearestAction(ship, mission, landedOn) {
  let best = null;
  let bestGap = Infinity;
  for (const body of BODIES) {
    const gap = distance(ship, body) - body.radius;
    if (gap < SURVEY.reach && gap < bestGap) {
      best = body;
      bestGap = gap;
    }
  }
  if (!best) return null;
  let verb;
  if (best.kind === 'carrier') verb = 'dock';
  else if (!knows(mission, best.id, KNOWS.surveyed)) verb = best.survey.verb ?? 'survey';
  else if (best.surface && !landedOn.has(best.surface)) verb = 'land';
  else return { body: best, verb: 'done', ready: false, reason: 'Surveyed already' };

  let reason = null;
  if (best.kind !== 'carrier' && !knows(mission, best.id, KNOWS.scanned)) reason = 'Scan it first  [Space]';
  else if (speedOf(ship) > SURVEY.maxRelativeSpeed) reason = 'Too fast to hold orbit: brake  [S]';
  return { body: best, verb, ready: reason === null, reason };
}

/** Surveys a body from orbit and returns the discovery card to show. */
export function surveyBody(body, mission, ship) {
  const s = body.survey;
  const gains = surveyGains(body, mission.fuelMax);
  mission.day += s.days ?? MISSION.surveyDays;
  if (s.maxFuel) mission.fuelMax += s.maxFuel;
  if (s.fuel) ship.fuel = Math.min(mission.fuelMax, ship.fuel + s.fuel);
  if (s.data) mission.dataCarried += s.data;
  if (s.scanBoost) mission.scanRange = SCAN.boostedRange;
  for (const id of s.reveals ?? []) {
    learn(mission, id, KNOWS.sensed);
    mission.pointed.add(id);
  }
  if (s.reveals) mission.target = s.reveals[0];
  else if (mission.target === body.id) mission.target = null;
  learn(mission, body.id, KNOWS.surveyed);
  mission.finds += 1;
  writeLog(mission, { kind: body.kind, title: s.title, note: s.note, gains });
  return { kicker: KICKER[body.kind] ?? 'NEW DISCOVERY', title: s.title, note: s.note, gains, kind: body.kind };
}

/** Docks with the Long Patience: full tanks, carried data filed safe, half a day spent. */
export function dockWithCarrier(mission, ship) {
  mission.day += 0.5;
  ship.fuel = mission.fuelMax;
  ship.vx = 0;
  ship.vy = 0;
  const filed = fileData(mission);
  const note = filed > 0 ? `${filed} data filed aboard. Tanks full.` : 'Tanks full. Nothing new to file yet.';
  const gains = filed > 0 ? [`+${filed} filed`, 'fuel full'] : ['fuel full'];
  writeLog(mission, { kind: 'carrier', title: 'Docked with the Long Patience', note, gains });
  return { kicker: 'DOCKED', title: 'Long Patience', note, gains, kind: 'carrier' };
}

/** Out of fuel and drifting: the carrier's tug brings Wick home at the cost of six days. */
export function callTug(mission, ship, carrier) {
  mission.day += MISSION.towDays;
  ship.x = carrier.x + carrier.radius + 90;
  ship.y = carrier.y + 30;
  ship.vx = 0;
  ship.vy = 0;
  ship.trail.length = 0;
  ship.fuel = mission.fuelMax * 0.5;
  const note = 'Tanks ran dry. The tug hauled Wick home: six days gone.';
  writeLog(mission, { kind: 'carrier', title: 'Towed home', note, gains: [`-${MISSION.towDays} days`] });
  return { kicker: 'TOWED HOME', title: 'The tug found you', note, gains: [`-${MISSION.towDays} days`], kind: 'carrier' };
}
