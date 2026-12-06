// The game's state and its modes: title, flight (with the chart overlay), surface and debrief.
// It routes keys and clicks to the mode in charge and resets the survey for another run.
import { VIEW } from './config.js';
import { FLIGHT_ZOOM } from './render/layout.js';
import { bodyById } from './world/sector.js';
import { createMission } from './mission/missionState.js';
import { closeSurvey, debriefReport } from './mission/debrief.js';
import { createShip } from './flight/ship.js';
import { createScanner } from './flight/scanner.js';
import { createEffects, updateEffects } from './render/effects.js';
import { chartHover, flightAct, flightClick, flightScan, flightTug, updateFlight } from './control/flightControl.js';
import { startLanding, updateSurface } from './control/surfaceControl.js';
import { playSound, setEngine, wakeAudio } from './audio/synth.js';

export function createGame(input) {
  const game = { input, mode: 'title', time: 0 };
  game.reset = () => resetSurvey(game);
  game.startLanding = (body) => startLanding(game, body);
  game.closeSurvey = (why) => endSurvey(game, why);
  resetSurvey(game);
  return game;
}

/** A fresh survey: Wick beside the carrier, full tanks, nothing known past the near worlds. */
function resetSurvey(game) {
  const carrier = bodyById('carrier');
  Object.assign(game, {
    mission: createMission(),
    ship: createShip(carrier.x + carrier.radius + 90, carrier.y + 20, -0.15),
    scanner: createScanner(),
    fx: createEffects(),
    card: null,
    cardAge: 99,
    freshLog: 99,
    expedition: null,
    landedOn: new Set(),
    drift: [],
    action: null,
    chartOpen: false,
    hoverId: null,
    fade: 0,
    report: null,
    routeClock: 0,
  });
  game.camera = { x: game.ship.x - (VIEW.width * 0.4) / FLIGHT_ZOOM, y: game.ship.y - (VIEW.height * 0.5) / FLIGHT_ZOOM };
}

function endSurvey(game, why) {
  closeSurvey(game.mission, game.ship, why);
  game.report = debriefReport(game.mission);
  game.mode = 'debrief';
  game.chartOpen = false;
  game.expedition = null;
  setEngine(0);
  playSound(game.report.sourceFound ? 'source' : 'dock');
}

function launch(game) {
  game.mode = 'flight';
  game.fade = 1;
  playSound('dock');
}

function handleKey(game, code) {
  if (game.mode === 'title') {
    if (code === 'Enter' || code === 'Space') launch(game);
    return;
  }
  if (game.mode === 'debrief') {
    if (code === 'Enter') {
      resetSurvey(game);
      launch(game);
    }
    return;
  }
  if (game.mode !== 'flight') return;
  if (code === 'Space') flightScan(game);
  else if (code === 'KeyE') flightAct(game);
  else if (code === 'KeyM' || code === 'Tab') {
    game.chartOpen = !game.chartOpen;
    playSound('click');
  } else if (code === 'Escape') game.chartOpen = false;
  else if (code === 'KeyT') flightTug(game);
  else if (code === 'KeyJ' && game.action?.verb === 'dock' && game.mission.dataBanked + game.mission.dataCarried > 0) game.closeSurvey('home');
}

function handleClick(game, event) {
  if (game.mode === 'title') launch(game);
  else if (game.mode === 'flight') flightClick(game, event.x, event.y);
}

/** One frame of the whole game. */
export function updateGame(game, dt) {
  game.time += dt;
  game.cardAge += dt;
  game.freshLog += dt;
  game.fade = Math.max(0, game.fade - dt * 1.6);
  const pressed = new Set();
  for (const event of game.input.drain()) {
    wakeAudio();
    if (event.type === 'key') {
      pressed.add(event.code);
      handleKey(game, event.code);
    } else if (event.type === 'click') handleClick(game, event);
  }
  if (game.mode === 'flight') {
    chartHover(game);
    updateFlight(game, dt);
  } else if (game.mode === 'surface') updateSurface(game, dt, pressed);
  updateEffects(game.fx, dt);
}
