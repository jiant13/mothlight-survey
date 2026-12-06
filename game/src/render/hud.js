// The flight instruments: the resource strip (fuel, days, data held and filed, speed), the
// objective in the top right, the action prompt at the bottom and the controls legend.
import { FONT, PALETTE, SHIP, VIEW, font } from '../config.js';
import { KIND_LABEL, surveyGains } from '../world/sector.js';
import { daysLeft } from '../mission/missionState.js';
import { speedOf } from '../flight/ship.js';
import { MARGIN, caption, drawPanel, roundedRect } from './panel.js';

const STRIP = { x: MARGIN, y: MARGIN, h: 80 };
const CELLS = [
  { key: 'fuel', label: 'FUEL', w: 200 },
  { key: 'days', label: 'DAYS LEFT', w: 128 },
  { key: 'held', label: 'DATA HELD', w: 128 },
  { key: 'filed', label: 'FILED', w: 120 },
  { key: 'speed', label: 'SPEED', w: 112 },
];

function bigValue(ctx, text, x, y, color, unit = '') {
  ctx.font = font(28, 700, FONT.mono);
  ctx.fillStyle = color;
  ctx.textBaseline = 'top';
  ctx.fillText(text, x, y);
  if (!unit) return;
  const w = ctx.measureText(text).width;
  ctx.font = font(13, 600);
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(unit, x + w + 6, y + 12);
}

function fuelBar(ctx, x, y, w, fuel, max, time) {
  const low = fuel < SHIP.lowFuel;
  roundedRect(ctx, x, y, w, 6, 3);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fill();
  const share = Math.max(0, fuel / max);
  if (share > 0) {
    roundedRect(ctx, x, y, Math.max(6, w * share), 6, 3);
    const blink = low && Math.sin(time * 8) > 0;
    ctx.fillStyle = low ? (blink ? PALETTE.rose : '#a0434d') : PALETTE.amber;
    ctx.fill();
  }
}

/** The resource strip along the top left: every number a route decision depends on. */
export function drawResourceStrip(ctx, mission, ship, time) {
  const width = CELLS.reduce((sum, cell) => sum + cell.w, 0);
  drawPanel(ctx, STRIP.x, STRIP.y, width, STRIP.h);
  let x = STRIP.x;
  for (const [index, cell] of CELLS.entries()) {
    const left = x + 16;
    caption(ctx, cell.label, left, STRIP.y + 14);
    if (cell.key === 'fuel') {
      const low = ship.fuel < SHIP.lowFuel;
      bigValue(ctx, String(Math.ceil(ship.fuel)), left, STRIP.y + 30, low ? PALETTE.rose : PALETTE.ink, `/ ${mission.fuelMax}`);
      fuelBar(ctx, left + 96, STRIP.y + 44, cell.w - 96 - 32, ship.fuel, mission.fuelMax, time);
    } else if (cell.key === 'days') {
      const remaining = daysLeft(mission);
      bigValue(ctx, String(Math.ceil(remaining)), left, STRIP.y + 30, remaining < 6 ? PALETTE.rose : PALETTE.ink, `/ ${mission.daysTotal}`);
    } else if (cell.key === 'held') {
      bigValue(ctx, String(mission.dataCarried), left, STRIP.y + 30, PALETTE.amber);
    } else if (cell.key === 'filed') {
      bigValue(ctx, String(mission.dataBanked), left, STRIP.y + 30, PALETTE.teal);
    } else {
      bigValue(ctx, String(Math.round(speedOf(ship))), left, STRIP.y + 30, PALETTE.ink);
    }
    x += cell.w;
    if (index < CELLS.length - 1) {
      ctx.fillStyle = PALETTE.panelEdge;
      ctx.fillRect(x, STRIP.y + 16, 1, STRIP.h - 32);
    }
  }
}

/** What the survey asks of the pilot now, top right, right-aligned. */
export function drawObjective(ctx, objective) {
  const right = VIEW.width - MARGIN;
  caption(ctx, 'MOTHLIGHT  ·  SURVEY OF THE QUIET REACH', right, MARGIN + 6, PALETTE.amber, 'right');
  ctx.font = font(17, 700);
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillText(objective.title, right, MARGIN + 26);
  ctx.font = font(13, 500);
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(objective.detail, right, MARGIN + 50);
  ctx.textAlign = 'left';
}

const VERB_LABEL = { survey: 'SURVEY', skim: 'SKIM', land: 'LAND ROVER', dock: 'DOCK', done: 'DONE' };

/** The action prompt, bottom centre: the key, the verb, the body and what it would give. */
export function drawActionPrompt(ctx, action, mission, extra) {
  const parts = [];
  if (action) {
    const { body, verb, ready, reason } = action;
    const gains = verb === 'survey' || verb === 'skim' ? surveyGains(body, mission.fuelMax).join('  ·  ') : verb === 'land' ? 'drive to the buried sites  ·  1 day' : verb === 'dock' ? 'refuel  ·  file data  ·  ½ day' : '';
    parts.push({ key: ready ? 'E' : null, verb: VERB_LABEL[verb], name: `${body.name} · ${KIND_LABEL[body.kind]}`, detail: ready ? gains : reason, ready });
  }
  if (extra) parts.push(extra);
  if (parts.length === 0) return;
  let y = VIEW.height - MARGIN - 48;
  for (const part of parts.reverse()) {
    drawPromptPill(ctx, part, y);
    y -= 56;
  }
}

function drawPromptPill(ctx, part, y) {
  ctx.font = font(15, 700);
  const verbW = ctx.measureText(part.verb).width;
  ctx.font = font(15, 600);
  const nameW = ctx.measureText(part.name).width;
  ctx.font = font(13, 600);
  const detailW = ctx.measureText(part.detail).width;
  const keyW = part.key ? 32 : 0;
  const w = 24 + keyW + verbW + 16 + nameW + 20 + detailW + 24;
  const x = (VIEW.width - w) / 2;
  roundedRect(ctx, x, y, w, 48, 24);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = part.ready ? PALETTE.amber : PALETTE.panelEdge;
  ctx.lineWidth = part.ready ? 1.5 : 1;
  ctx.stroke();
  let cx = x + 24;
  ctx.textBaseline = 'middle';
  if (part.key) {
    roundedRect(ctx, cx, y + 12, 24, 24, 6);
    ctx.fillStyle = PALETTE.amber;
    ctx.fill();
    ctx.fillStyle = '#1a1206';
    ctx.font = font(14, 800);
    ctx.textAlign = 'center';
    ctx.fillText(part.key, cx + 12, y + 25);
    ctx.textAlign = 'left';
    cx += keyW;
  }
  ctx.font = font(15, 700);
  ctx.fillStyle = part.ready ? PALETTE.amber : PALETTE.muted;
  ctx.fillText(part.verb, cx, y + 25);
  cx += verbW + 16;
  ctx.font = font(15, 600);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(part.name, cx, y + 25);
  cx += nameW + 20;
  ctx.font = font(13, 600);
  ctx.fillStyle = PALETTE[part.tone] ?? (part.ready ? PALETTE.teal : PALETTE.rose);
  ctx.fillText(part.detail, cx, y + 25);
}

/** The controls legend, bottom right, quiet until needed. */
export function drawControls(ctx) {
  const lines = [['W / ↑', 'thrust'], ['A D', 'turn'], ['S', 'brake'], ['Space', 'scan'], ['E', 'act'], ['M', 'chart']];
  let y = VIEW.height - MARGIN - lines.length * 20 + 4;
  ctx.textBaseline = 'top';
  for (const [key, what] of lines) {
    ctx.font = font(12, 700, FONT.mono);
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'right';
    ctx.fillText(key, VIEW.width - MARGIN - 64, y);
    ctx.font = font(12, 500);
    ctx.fillStyle = PALETTE.muted;
    ctx.textAlign = 'left';
    ctx.fillText(what, VIEW.width - MARGIN - 56, y);
    y += 20;
  }
}
