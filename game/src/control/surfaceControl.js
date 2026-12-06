// A landing, one frame at a time: drive the rover, answer scans and samples with sound, log and
// cards, and lift Wick back to orbit when the pilot says so or the battery runs flat.
import { MISSION } from '../config.js';
import { bodyById } from '../world/sector.js';
import { daysLeft, writeLog } from '../mission/missionState.js';
import { beginExpedition, sampledCount, updateExpedition } from '../surface/expedition.js';
import { playSound, setEngine } from '../audio/synth.js';

/** Sets the rover down on a surveyed world: a day for the descent. */
export function startLanding(game, body) {
  game.expedition = beginExpedition(body.surface);
  game.landedOn.add(body.surface);
  game.mission.day += 1;
  game.mode = 'surface';
  game.fade = 1;
  game.ship.vx = 0;
  game.ship.vy = 0;
  setEngine(0);
  playSound('land');
}

function leaveSurface(game, why) {
  const { expedition, mission } = game;
  const body = bodyById(expedition.world.id);
  const done = sampledCount(expedition);
  const note = why === 'recall' ? 'Battery flat: the lander recalled the rover.' : 'The rover is stowed. Back in orbit.';
  writeLog(mission, { kind: body.kind, title: `Lifted off ${expedition.world.world}`, note, gains: [`${done}/${expedition.sites.length} sites`] });
  game.card = { kicker: why === 'recall' ? 'ROVER RECALLED' : 'BACK IN ORBIT', title: expedition.world.world, note, gains: [`${done} of ${expedition.sites.length} sites sampled`], kind: body.kind };
  game.cardAge = 0;
  game.freshLog = 0;
  game.expedition = null;
  game.mode = 'flight';
  game.fade = 1;
  playSound('dock');
}

export function updateSurface(game, dt, pressed) {
  const { input, mission } = game;
  const controls = {
    drive: (input.isHeld('KeyD', 'ArrowRight') ? 1 : 0) - (input.isHeld('KeyA', 'ArrowLeft') ? 1 : 0),
    hop: pressed.has('KeyW') || pressed.has('ArrowUp'),
    scan: pressed.has('Space'),
    act: pressed.has('KeyE'),
  };
  mission.day += dt / MISSION.daySeconds;
  const events = [];
  const result = updateExpedition(game.expedition, controls, dt, events);
  for (const event of events) {
    if (event.type === 'scan') playSound('scan');
    if (event.type === 'hop') playSound('hop');
    if (event.type === 'found') playSound('answerNew');
    if (event.type === 'sample') sampleSite(game, event.site);
  }
  if (result) leaveSurface(game, result);
  else if (daysLeft(mission) <= 0) game.closeSurvey('jump');
}

function sampleSite(game, site) {
  const { mission, expedition } = game;
  const body = bodyById(expedition.world.id);
  mission.dataCarried += site.data;
  mission.finds += 1;
  const gains = [`+${site.data} data`];
  writeLog(mission, { kind: body.kind, title: site.name, note: site.note, gains });
  game.card = { kicker: `SAMPLED ON ${expedition.world.world.toUpperCase()}`, title: site.name, note: site.note, gains, kind: body.kind };
  game.cardAge = 0;
  game.freshLog = 0;
  playSound('sample');
}
