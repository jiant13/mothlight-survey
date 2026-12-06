// Puts one frame together in layers: sky, the Veil and the belt, bodies, the drift path, sparks,
// Wick, scan rings, labels and markers, then the instruments, then any overlay or fade.
import { PALETTE, VIEW } from '../config.js';
import { BODIES } from '../world/sector.js';
import { KNOWS } from '../mission/missionState.js';
import { currentObjective } from '../mission/objectives.js';
import { expeditionAction } from '../surface/expedition.js';
import { drawPlanet, isPlanet } from './planets.js';
import { drawStructure } from './structures.js';
import { drawWick } from './shipArt.js';
import { drawDriftPath, drawParticles, drawPings, drawScanRings, drawWake } from './effects.js';
import { drawBodyLabel, drawNavMarkers } from './labels.js';
import { drawActionPrompt, drawControls, drawObjective, drawResourceStrip } from './hud.js';
import { drawSurveyLog } from './logPanel.js';
import { FULL_CHART, MINI_CHART, drawSectorChart } from './chart.js';
import { drawDiscoveryCard } from './discoveryCard.js';
import { drawDebrief, drawTitleScreen } from './screens.js';
import { drawSurface } from './surfaceArt.js';
import { drawSurfaceControls, drawSurfaceStrip } from './surfaceHud.js';
import { MARGIN } from './panel.js';
import { FLIGHT_ZOOM } from './layout.js';

function onScreen(sx, sy, margin) {
  return sx > -margin && sy > -margin && sx < VIEW.width + margin && sy < VIEW.height + margin;
}

function drawSpace(ctx, game, backdrop) {
  const { camera, ship, mission, time } = game;
  const z = FLIGHT_ZOOM;
  const view = { w: VIEW.width / z, h: VIEW.height / z };
  backdrop.drawSky(ctx, camera);
  ctx.save();
  ctx.scale(z, z);
  backdrop.drawVeil(ctx, camera, view);
  backdrop.drawBelt(ctx, camera, time, view);
  drawWake(ctx, ship, camera);
  for (const body of BODIES) {
    const sx = body.x - camera.x;
    const sy = body.y - camera.y;
    if (!onScreen(sx * z, sy * z, (body.kind === 'lantern' ? 460 : body.radius * 2.6 + 40) * z)) continue;
    if (isPlanet(body)) drawPlanet(ctx, body, sx, sy, time);
    else drawStructure(ctx, body, sx, sy, time, { surveyed: mission.knowledge[body.id] >= KNOWS.surveyed });
  }
  if (game.mode === 'flight' && !game.chartOpen) drawDriftPath(ctx, game.drift, camera);
  drawScanRings(ctx, game.scanner, camera);
  drawParticles(ctx, game.fx, camera);
  drawPings(ctx, game.scanner, camera);
  ctx.restore();
  drawWick(ctx, (ship.x - camera.x) * z, (ship.y - camera.y) * z, ship.angle, { flame: ship.flame, braking: ship.braking, time, scale: 0.9 });
  for (const body of BODIES) {
    const sx = (body.x - camera.x) * z;
    const sy = (body.y - camera.y) * z;
    if (onScreen(sx, sy, 60)) drawBodyLabel(ctx, body, sx, sy, mission, game.action?.body === body || mission.target === body.id, z);
  }
  drawNavMarkers(ctx, mission, ship, camera, z);
}

function extraPrompt(game) {
  const { ship, mission, action } = game;
  if (ship.fuel <= 0) return { key: 'T', verb: 'CALL TUG', name: 'the carrier hauls Wick home', detail: '−6 days', ready: true };
  const toFile = mission.dataBanked + mission.dataCarried;
  if (action?.verb === 'dock' && toFile > 0) {
    return { key: 'J', verb: 'END SURVEY', name: 'jump home with the Long Patience', detail: `${toFile} data to file`, ready: true };
  }
  return null;
}

function drawFlightInstruments(ctx, game) {
  const { mission, ship, time } = game;
  drawResourceStrip(ctx, mission, ship, time);
  drawObjective(ctx, currentObjective(mission, ship));
  drawSurveyLog(ctx, mission, game.freshLog);
  drawSectorChart(ctx, MINI_CHART, { mission, ship, time });
  if (game.mode !== 'flight') return;
  if (game.chartOpen) {
    ctx.fillStyle = 'rgba(3,4,10,0.8)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    drawSectorChart(ctx, FULL_CHART, { mission, ship, time, large: true, hoverId: game.hoverId });
    return;
  }
  drawActionPrompt(ctx, game.action, mission, extraPrompt(game));
  drawControls(ctx);
  drawDiscoveryCard(ctx, game.card, game.cardAge);
}

function drawSurfaceView(ctx, game) {
  const { expedition, mission, time } = game;
  drawSurface(ctx, expedition, time);
  drawSurfaceStrip(ctx, expedition, mission, time);
  drawObjective(ctx, { title: `Landed on ${expedition.world.world}`, detail: 'Scan for buried sites, sample them, get back to the lander.' });
  drawSurveyLog(ctx, mission, game.freshLog);
  const action = expeditionAction(expedition);
  if (action) drawActionPrompt(ctx, null, mission, { ...action, key: action.ready ? 'E' : null });
  drawSurfaceControls(ctx, VIEW.width - MARGIN - 128, VIEW.height - MARGIN - 76);
  drawDiscoveryCard(ctx, game.card, game.cardAge);
}

/** Draws the whole frame for whatever mode the game is in. */
export function drawFrame(ctx, game, backdrop) {
  ctx.fillStyle = PALETTE.space;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  if (game.mode === 'title') {
    backdrop.drawSky(ctx, { x: game.time * 14, y: 900 });
    drawTitleScreen(ctx, game.time);
  } else if (game.mode === 'surface') {
    drawSurfaceView(ctx, game);
  } else {
    drawSpace(ctx, game, backdrop);
    drawFlightInstruments(ctx, game);
    if (game.mode === 'debrief') drawDebrief(ctx, game.report, game.time);
  }
  if (game.fade > 0) {
    ctx.fillStyle = `rgba(0,0,0,${game.fade})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}
