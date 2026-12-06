// The screenshot scenes behind ?shot=cover|lantern|chart|surface. Each plays the survey forward
// through the game's own rules (the same scans, surveys and docking a pilot's keys trigger),
// then holds one moment of flight, landing or charting for the camera.
import { VIEW } from './config.js';
import { FLIGHT_ZOOM } from './render/layout.js';
import { bodyById } from './world/sector.js';
import { KNOWS, learn } from './mission/missionState.js';
import { predictDrift } from './flight/gravity.js';
import { dockWithCarrier, nearestAction, surveyBody } from './flight/survey.js';
import { emitBurst, emitExhaust, updateEffects } from './render/effects.js';
import { beginExpedition } from './surface/expedition.js';

/** Scans and surveys each body in turn, as a pilot would. */
function surveyInOrder(game, ids) {
  for (const id of ids) {
    if (id === 'carrier') {
      dockWithCarrier(game.mission, game.ship);
      continue;
    }
    learn(game.mission, id, KNOWS.scanned);
    surveyBody(bodyById(id), game.mission, game.ship);
  }
}

/** Lays a flown route through the given bodies onto the chart, ending at the ship. */
function flownRoute(game, ids) {
  const stops = ids.map((id) => bodyById(id));
  stops.push(game.ship);
  for (let i = 1; i < stops.length; i += 1) {
    const a = stops[i - 1];
    const b = stops[i];
    const bend = (i % 2 ? 1 : -1) * 120;
    for (let t = 0; t <= 1; t += 0.05) {
      const nx = -(b.y - a.y);
      const ny = b.x - a.x;
      const len = Math.hypot(nx, ny) || 1;
      const arc = Math.sin(t * Math.PI) * bend;
      game.mission.route.push({ x: a.x + (b.x - a.x) * t + (nx / len) * arc, y: a.y + (b.y - a.y) * t + (ny / len) * arc });
    }
  }
}

function placeShip(game, x, y, angle, vx, vy, fuel) {
  Object.assign(game.ship, { x, y, angle, vx, vy, fuel });
}

function burn(game, seconds) {
  game.ship.thrusting = true;
  game.ship.flame = 1;
  for (let t = 0; t < seconds; t += 1 / 30) {
    emitExhaust(game.fx, game.ship, 1 / 30);
    updateEffects(game.fx, 1 / 30);
  }
}

/** Moves the camera so world point (x, y) sits at screen point (screenX, screenY). */
function centreOn(game, x, y, screenX, screenY) {
  game.camera.x = x - screenX / FLIGHT_ZOOM;
  game.camera.y = y - screenY / FLIGHT_ZOOM;
}

function scanFrom(game, radius, answered) {
  const { ship, scanner, mission } = game;
  scanner.rings.push({ x: ship.x, y: ship.y, radius, reach: mission.scanRange, touched: new Set(answered) });
  for (const id of answered) {
    learn(mission, id, KNOWS.scanned);
    scanner.pings.push({ id, age: 0.35, isNew: true });
  }
}

function settleFlight(game) {
  game.mode = 'flight';
  game.drift = predictDrift(game.ship);
  game.action = nearestAction(game.ship, game.mission, game.landedOn);
}

function stageCover(game) {
  surveyInOrder(game, ['tess', 'pell', 'carrier', 'saltmarsh']);
  game.mission.day = 9.4;
  placeShip(game, 2354, 1699, -0.71, 52, -44, 46);
  flownRoute(game, ['carrier', 'tess', 'pell', 'carrier', 'saltmarsh']);
  burn(game, 0.7);
  scanFrom(game, 300, ['orrin', 'wisp']);
  game.mission.target = 'beacon1';
  const orrin = bodyById('orrin');
  centreOn(game, orrin.x, orrin.y, 760, 560);
  settleFlight(game);
}

function stageLantern(game) {
  surveyInOrder(game, ['tess', 'pell', 'saltmarsh', 'carrier', 'orrin', 'choir', 'beacon1', 'cache', 'hollow', 'beacon2', 'glass']);
  game.mission.day = 27.2;
  const lantern = bodyById('lantern');
  placeShip(game, lantern.x - 340, lantern.y + 60, -0.18, 60, -12, 38);
  learn(game.mission, 'lantern', KNOWS.scanned);
  game.card = surveyBody(lantern, game.mission, game.ship);
  game.cardAge = 1.1;
  game.freshLog = 0.4;
  flownRoute(game, ['carrier', 'tess', 'pell', 'saltmarsh', 'carrier', 'orrin', 'choir', 'beacon1', 'cache', 'hollow', 'beacon2', 'glass']);
  emitBurst(game.fx, lantern.x, lantern.y, '255,220,150', 120);
  for (let t = 0; t < 0.45; t += 1 / 30) updateEffects(game.fx, 1 / 30);
  burn(game, 0.3);
  game.ship.flame = 0.45;
  centreOn(game, lantern.x, lantern.y, 580, 420);
  settleFlight(game);
}

function stageChart(game) {
  surveyInOrder(game, ['tess', 'pell', 'saltmarsh', 'carrier', 'orrin', 'wisp', 'choir', 'beacon1', 'kiln', 'cache', 'hollow', 'beacon2']);
  game.mission.day = 21.6;
  const second = bodyById('beacon2');
  placeShip(game, second.x + 160, second.y + 260, 0.6, 180, 120, 52);
  flownRoute(game, ['carrier', 'tess', 'pell', 'saltmarsh', 'carrier', 'orrin', 'wisp', 'choir', 'beacon1', 'kiln', 'cache', 'hollow', 'beacon2']);
  learn(game.mission, 'glass', KNOWS.scanned);
  game.mission.target = 'lantern';
  game.chartOpen = true;
  game.hoverId = 'lantern';
  centreOn(game, game.ship.x, game.ship.y, VIEW.width * 0.4, VIEW.height / 2);
  settleFlight(game);
}

function stageSurface(game) {
  surveyInOrder(game, ['tess', 'pell', 'saltmarsh', 'carrier', 'orrin', 'kiln']);
  game.mission.day = 14.3;
  const expedition = beginExpedition('kiln');
  const [first, second] = expedition.sites;
  first.found = true;
  first.sampled = true;
  second.found = true;
  game.mission.dataCarried += first.data;
  game.mission.log.unshift({ day: 15, kind: 'lava', title: first.name, note: first.note, gains: [`+${first.data} data`] });
  Object.assign(expedition.rover, { x: second.x - 170, vx: 150, facing: 1 });
  expedition.rover.y = expedition.terrain.heightAt(expedition.rover.x) - 16;
  expedition.rover.tilt = expedition.terrain.slopeAt(expedition.rover.x);
  expedition.battery = expedition.world.battery * 0.58;
  expedition.rings.push({ x: expedition.rover.x, y: expedition.rover.y, radius: 360 });
  game.expedition = expedition;
  game.landedOn.add('kiln');
  game.card = { kicker: 'SAMPLED ON KILN', title: first.name, note: first.note, gains: [`+${first.data} data`], kind: 'lava' };
  game.cardAge = 1.2;
  game.freshLog = 1;
  game.mode = 'surface';
}

const STAGES = { cover: stageCover, lantern: stageLantern, chart: stageChart, surface: stageSurface };

/** Sets the game up for the named shot (the cover when the name is unknown). */
export function stageShot(name, game) {
  game.reset();
  game.time = 6.3;
  (STAGES[name] ?? stageCover)(game);
}
