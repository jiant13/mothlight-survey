// Flight, one frame at a time: read the keys, fly Wick, tick the days, roll the scan rings,
// work out what E would do, and answer E, clicks and the tug. Draws nothing.
import { MISSION, SHIP, VIEW } from '../config.js';
import { distance } from '../core/vector.js';
import { BODIES, bodyById } from '../world/sector.js';
import { KNOWS, daysLeft, learn } from '../mission/missionState.js';
import { predictDrift } from '../flight/gravity.js';
import { flyShip } from '../flight/ship.js';
import { fireScan, senseNearby, updateScanner } from '../flight/scanner.js';
import { callTug, dockWithCarrier, nearestAction, surveyBody } from '../flight/survey.js';
import { emitBurst, emitExhaust } from '../render/effects.js';
import { FULL_CHART, chartPick } from '../render/chart.js';
import { FLIGHT_ZOOM } from '../render/layout.js';
import { playSound, setEngine } from '../audio/synth.js';

const SIGHT = 820;

function readControls(input) {
  return {
    turn: (input.isHeld('KeyD', 'ArrowRight') ? 1 : 0) - (input.isHeld('KeyA', 'ArrowLeft') ? 1 : 0),
    thrust: input.isHeld('KeyW', 'ArrowUp'),
    brake: input.isHeld('KeyS', 'ArrowDown'),
  };
}

function followCamera(game, dt) {
  const { ship, camera } = game;
  const tx = ship.x + ship.vx * 0.45 - (VIEW.width * 0.4) / FLIGHT_ZOOM;
  const ty = ship.y + ship.vy * 0.45 - (VIEW.height * 0.5) / FLIGHT_ZOOM;
  const ease = Math.min(1, dt * 3);
  camera.x += (tx - camera.x) * ease;
  camera.y += (ty - camera.y) * ease;
}

/** Bodies Wick can see with its own eyes become at least a blip on the chart. */
function noticeNearby(mission, ship) {
  senseNearby(mission, ship);
  for (const body of BODIES) {
    if (distance(ship, body) - body.radius < SIGHT) learn(mission, body.id, KNOWS.sensed);
  }
}

export function updateFlight(game, dt) {
  const { ship, mission, input } = game;
  if (game.chartOpen) {
    setEngine(0);
    return;
  }
  const fuelBefore = ship.fuel;
  const wasBumped = ship.bumped;
  flyShip(ship, readControls(input), dt);
  if (ship.bumped && !wasBumped) playSound('bump');
  if (fuelBefore >= SHIP.lowFuel && ship.fuel < SHIP.lowFuel) playSound('lowFuel');
  emitExhaust(game.fx, ship, dt);
  setEngine(ship.thrusting ? 1 : ship.braking ? 0.5 : 0);

  mission.day += dt / MISSION.daySeconds;
  noticeNearby(mission, ship);
  updateScanner(game.scanner, mission, dt, (body, isNew) => playSound(isNew ? 'answerNew' : 'answer'));

  game.routeClock += dt;
  if (game.routeClock > 0.4) {
    game.routeClock = 0;
    mission.route.push({ x: ship.x, y: ship.y });
    if (mission.route.length > 900) mission.route.shift();
  }
  game.drift = predictDrift(ship);
  game.action = nearestAction(ship, mission, game.landedOn);
  followCamera(game, dt);
  if (daysLeft(mission) <= 0) game.closeSurvey('jump');
}

function showCard(game, card, sound) {
  game.card = card;
  game.cardAge = 0;
  game.freshLog = 0;
  playSound(sound);
}

/** E in flight: dock, survey, skim or land, if the action is ready. */
export function flightAct(game) {
  const action = game.action;
  if (!action || !action.ready) {
    playSound('click');
    return;
  }
  const { body, verb } = action;
  if (verb === 'dock') showCard(game, dockWithCarrier(game.mission, game.ship), 'dock');
  else if (verb === 'land') game.startLanding(body);
  else {
    const card = surveyBody(body, game.mission, game.ship);
    emitBurst(game.fx, body.x, body.y, body.kind === 'lantern' ? '255,220,150' : '255,214,140', body.kind === 'lantern' ? 120 : 46);
    showCard(game, card, body.kind === 'lantern' ? 'source' : 'discover');
  }
}

export function flightScan(game) {
  if (game.chartOpen) return;
  if (fireScan(game.scanner, game.ship, game.mission)) playSound('scan');
}

/** T with dry tanks: the carrier's tug brings Wick home, for six days. */
export function flightTug(game) {
  if (game.ship.fuel > 0 || game.chartOpen) return;
  showCard(game, callTug(game.mission, game.ship, bodyById('carrier')), 'dock');
}

/** A click on the large chart or on a body in view sets the course marker. */
export function flightClick(game, x, y) {
  const { mission } = game;
  let picked = null;
  if (game.chartOpen) picked = chartPick(FULL_CHART, x, y, mission);
  else {
    const wx = x / FLIGHT_ZOOM + game.camera.x;
    const wy = y / FLIGHT_ZOOM + game.camera.y;
    picked = BODIES.find((body) => mission.knowledge[body.id] >= KNOWS.sensed && Math.hypot(body.x - wx, body.y - wy) < body.radius + 30) ?? null;
  }
  if (!picked) return;
  mission.target = mission.target === picked.id ? null : picked.id;
  playSound('click');
}

export function chartHover(game) {
  const { mouse } = game.input;
  const body = game.chartOpen ? chartPick(FULL_CHART, mouse.x, mouse.y, game.mission) : null;
  game.hoverId = body ? body.id : null;
}
