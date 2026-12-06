// The survey's running record: days spent, data carried and filed, what Wick knows about each
// body, and the log of what was found. Pure data and small rules; no drawing, no input.
import { MISSION, SCAN, SHIP } from '../config.js';
import { BODIES } from '../world/sector.js';

/** Knowledge of a body, in order: unknown, sensed (a gravity blip), charted, scanned, surveyed. */
export const KNOWS = { unknown: 0, sensed: 1, charted: 2, scanned: 3, surveyed: 4 };

export function createMission() {
  const knowledge = {};
  for (const body of BODIES) knowledge[body.id] = body.charted ? KNOWS.charted : KNOWS.unknown;
  knowledge.carrier = KNOWS.surveyed;
  return {
    day: 0,
    daysTotal: MISSION.days,
    dataCarried: 0,
    dataBanked: 0,
    fuelMax: SHIP.fuelMax,
    scanRange: SCAN.range,
    knowledge,
    pointed: new Set(),
    route: [],
    log: [],
    finds: 0,
    target: null,
    outcome: null,
  };
}

export function daysLeft(mission) {
  return Math.max(0, mission.daysTotal - mission.day);
}

export function knows(mission, id, level) {
  return mission.knowledge[id] >= level;
}

/** Raises what Wick knows about a body; knowledge never goes down. */
export function learn(mission, id, level) {
  if (mission.knowledge[id] < level) mission.knowledge[id] = level;
}

/** Adds a line to the survey log, newest first, stamped with the day it happened on. */
export function writeLog(mission, entry) {
  mission.log.unshift({ day: Math.floor(mission.day) + 1, ...entry });
  if (mission.log.length > 40) mission.log.length = 40;
}

/** Files carried data aboard the carrier, where it is safe whatever happens next. */
export function fileData(mission) {
  const filed = mission.dataCarried;
  mission.dataBanked += filed;
  mission.dataCarried = 0;
  return filed;
}

export function surveyedCount(mission) {
  return BODIES.filter((b) => b.id !== 'carrier' && mission.knowledge[b.id] >= KNOWS.surveyed).length;
}
