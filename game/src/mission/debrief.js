// How a survey ends and what it is worth: the carrier jumps when the days run out, and only data
// filed aboard counts in full. Data still in Wick's hold when the carrier leaves counts for half.
import { MISSION } from '../config.js';
import { distance } from '../core/vector.js';
import { bodyById } from '../world/sector.js';
import { KNOWS, fileData, surveyedCount } from './missionState.js';

const RANKS = [
  { at: 1800, title: 'Lamplighter', line: 'You followed every light to its source and brought it home.' },
  { at: 1100, title: 'Deep Surveyor', line: 'The far reach is on the chart because of you.' },
  { at: 500, title: 'Surveyor', line: 'A solid chart. The lights still wait further out.' },
  { at: 0, title: 'Cadet', line: 'The Quiet Reach kept most of its secrets this time.' },
];

/** Closes the survey, `why` being 'jump' (time ran out) or 'home' (the pilot chose to end it). */
export function closeSurvey(mission, ship, why) {
  const carrier = bodyById('carrier');
  const aboard = distance(ship, carrier) < carrier.radius + 260;
  let halved = 0;
  if (aboard || why === 'home') fileData(mission);
  else {
    halved = Math.floor(mission.dataCarried / 2);
    mission.dataBanked += halved;
    mission.dataCarried = 0;
  }
  mission.outcome = { why, aboard: aboard || why === 'home', halved, sourceFound: mission.knowledge.lantern >= KNOWS.surveyed };
  return mission.outcome;
}

export function rankFor(score) {
  return RANKS.find((rank) => score >= rank.at);
}

/** The numbers and lines the debrief screen shows. */
export function debriefReport(mission) {
  const score = mission.dataBanked;
  return {
    score,
    rank: rankFor(score),
    surveyed: surveyedCount(mission),
    daysUsed: Math.min(MISSION.days, Math.ceil(mission.day)),
    sourceFound: mission.outcome?.sourceFound ?? false,
    halved: mission.outcome?.halved ?? 0,
    finds: mission.log.filter((entry) => entry.kind !== 'carrier').slice(0, 6),
  };
}
