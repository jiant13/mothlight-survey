// The sector chart: the whole Quiet Reach shrunk into a panel, showing only what Wick knows: the
// route flown, the worlds charted, scanned and surveyed, gravity blips and named signals. The
// small one sits bottom left in flight; M opens the large one, where a click sets the course.
import { MISSION, PALETTE, VIEW, font } from '../config.js';
import { clamp, distance } from '../core/vector.js';
import { BODIES, SECTOR, VEIL, bodyById } from '../world/sector.js';
import { KNOWS, daysLeft } from '../mission/missionState.js';
import { KIND_COLOR, MARGIN, caption, drawPanel } from './panel.js';
import { lightSeconds } from './labels.js';

export const MINI_CHART = { x: MARGIN, y: VIEW.height - MARGIN - 192, w: 304, h: 192 };
export const FULL_CHART = { x: 136, y: 96, w: 1008, h: 616 };

function projection(rect, header) {
  const pad = 14;
  const s = Math.min((rect.w - pad * 2) / SECTOR.width, (rect.h - header - pad * 2) / SECTOR.height);
  const ox = rect.x + (rect.w - SECTOR.width * s) / 2;
  const oy = rect.y + header + (rect.h - header - SECTOR.height * s) / 2;
  return { s, toX: (x) => ox + x * s, toY: (y) => oy + y * s };
}

function markerSize(body, p, large) {
  return clamp(body.radius * p.s * (large ? 1.6 : 2.2), large ? 4 : 2.5, large ? 14 : 8);
}

/** Which known body sits under a point on a chart, if any. */
export function chartPick(rect, x, y, mission) {
  const p = projection(rect, 40);
  let best = null;
  let bestD = 18;
  for (const body of BODIES) {
    if (mission.knowledge[body.id] < KNOWS.sensed) continue;
    const d = Math.hypot(p.toX(body.x) - x, p.toY(body.y) - y);
    if (d < bestD) {
      best = body;
      bestD = d;
    }
  }
  return best;
}

/** Draws the chart into `rect`; `large` adds names, a legend and the course line. */
export function drawSectorChart(ctx, rect, { mission, ship, time, large = false, hoverId = null }) {
  const header = large ? 40 : 34;
  drawPanel(ctx, rect.x, rect.y, rect.w, rect.h, 'SECTOR CHART');
  caption(ctx, large ? 'CLICK A WORLD TO SET COURSE  ·  M TO CLOSE' : `${lightSeconds(SECTOR.width)} ACROSS`, rect.x + rect.w - 16, rect.y + 14, PALETTE.faint, 'right');
  const p = projection(rect, header);

  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x + 2, rect.y + header, rect.w - 4, rect.h - header - 2);
  ctx.clip();

  ctx.strokeStyle = 'rgba(150,172,230,0.07)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx <= SECTOR.width; gx += 1000) {
    ctx.beginPath();
    ctx.moveTo(p.toX(gx), p.toY(0));
    ctx.lineTo(p.toX(gx), p.toY(SECTOR.height));
    ctx.stroke();
  }
  for (let gy = 0; gy <= SECTOR.height; gy += 1000) {
    ctx.beginPath();
    ctx.moveTo(p.toX(0), p.toY(gy));
    ctx.lineTo(p.toX(SECTOR.width), p.toY(gy));
    ctx.stroke();
  }

  const veil = ctx.createRadialGradient(p.toX(VEIL.x), p.toY(VEIL.y), 0, p.toX(VEIL.x), p.toY(VEIL.y), VEIL.radius * p.s);
  veil.addColorStop(0, 'rgba(160,110,230,0.28)');
  veil.addColorStop(1, 'rgba(160,110,230,0)');
  ctx.fillStyle = veil;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

  drawRoute(ctx, mission.route, ship, p);
  if (large) drawCourse(ctx, mission, ship, p);
  for (const body of BODIES) drawChartBody(ctx, body, mission, p, time, large, hoverId === body.id);
  drawShipMark(ctx, ship, p, large);
  ctx.restore();
  if (large) {
    drawLegend(ctx, rect);
    drawCourseReadout(ctx, rect, mission, ship);
  }
}

function drawRoute(ctx, route, ship, p) {
  if (route.length < 2) return;
  ctx.strokeStyle = 'rgba(255,182,72,0.55)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([3, 4]);
  ctx.beginPath();
  ctx.moveTo(p.toX(route[0].x), p.toY(route[0].y));
  for (const point of route) ctx.lineTo(p.toX(point.x), p.toY(point.y));
  ctx.lineTo(p.toX(ship.x), p.toY(ship.y));
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawCourse(ctx, mission, ship, p) {
  const target = mission.target ? bodyById(mission.target) : null;
  if (!target) return;
  const sx = p.toX(ship.x);
  const sy = p.toY(ship.y);
  const tx = p.toX(target.x);
  const ty = p.toY(target.y);
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(tx, ty);
  ctx.stroke();
}

/** The plotted course in words, right-aligned in the chart's footer so it never covers a world. */
function drawCourseReadout(ctx, rect, mission, ship) {
  const target = mission.target ? bodyById(mission.target) : null;
  if (!target) return;
  const known = mission.knowledge[target.id] >= KNOWS.charted || mission.pointed.has(target.id);
  const d = distance(ship, target);
  const days = d / 420 / MISSION.daySeconds;
  const facts = `${lightSeconds(d)}  ·  about ${days.toFixed(1)} days at cruise  ·  ${Math.floor(daysLeft(mission))} days left`;
  const right = rect.x + rect.w - 16;
  const y = rect.y + rect.h - 22;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'right';
  ctx.font = font(13, 600);
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(facts, right, y);
  const factsW = ctx.measureText(facts).width;
  ctx.font = font(13, 800);
  ctx.fillStyle = PALETTE.amber;
  const name = known ? target.name : 'Unknown mass';
  ctx.fillText(name, right - factsW - 12, y);
  const nameW = ctx.measureText(name).width;
  ctx.textAlign = 'left';
  caption(ctx, 'COURSE', right - factsW - nameW - 24, y - 6, PALETTE.faint, 'right');
}

function drawChartBody(ctx, body, mission, p, time, large, hovered) {
  const level = mission.knowledge[body.id];
  const pointed = mission.pointed.has(body.id);
  if (level < KNOWS.sensed && !pointed) return;
  const x = p.toX(body.x);
  const y = p.toY(body.y);
  const r = markerSize(body, p, large);
  if (body.kind === 'carrier') {
    ctx.fillStyle = PALETTE.teal;
    ctx.fillRect(x - r, y - r * 0.6, r * 2, r * 1.2);
  } else if (level === KNOWS.sensed) {
    ctx.strokeStyle = pointed ? PALETTE.amber : PALETTE.muted;
    ctx.lineWidth = 1.5;
    ctx.setLineDash(pointed ? [] : [2, 2]);
    ctx.beginPath();
    ctx.arc(x, y, r + (pointed ? 2 + Math.sin(time * 4) * 1.5 : 0), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = pointed ? PALETTE.amber : PALETTE.muted;
    ctx.font = font(large ? 12 : 9, 800);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', x, y + 0.5);
    ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = level === KNOWS.charted ? PALETTE.faint : KIND_COLOR[body.kind];
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    if (level === KNOWS.surveyed) {
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(x, y, r + 3, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (mission.target === body.id || hovered) {
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, r + 7, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (large && (level >= KNOWS.charted || pointed)) {
    ctx.font = font(12, 700);
    ctx.fillStyle = level >= KNOWS.scanned ? PALETTE.ink : pointed && level < KNOWS.charted ? PALETTE.amber : PALETTE.muted;
    ctx.textBaseline = 'middle';
    ctx.fillText(body.name, x + r + (mission.target === body.id || hovered ? 12 : 8), y);
  }
}

function drawShipMark(ctx, ship, p, large) {
  const x = p.toX(ship.x);
  const y = p.toY(ship.y);
  const size = large ? 12 : 6;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(255,182,72,0.18)';
  ctx.beginPath();
  ctx.arc(0, 0, size * 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.rotate(ship.angle);
  ctx.fillStyle = PALETTE.amber;
  ctx.beginPath();
  ctx.moveTo(size, 0);
  ctx.lineTo(-size * 0.7, -size * 0.7);
  ctx.lineTo(-size * 0.3, 0);
  ctx.lineTo(-size * 0.7, size * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLegend(ctx, rect) {
  const items = [
    ['dot', KIND_COLOR.ice, 'scanned world'],
    ['ring', PALETTE.muted, 'unknown mass'],
    ['ring', PALETTE.amber, 'named signal'],
    ['box', PALETTE.teal, 'carrier'],
    ['line', PALETTE.amber, 'your route'],
  ];
  let x = rect.x + 16;
  const y = rect.y + rect.h - 22;
  ctx.font = font(12, 600);
  ctx.textBaseline = 'middle';
  for (const [shape, color, label] of items) {
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    if (shape === 'dot') {
      ctx.beginPath();
      ctx.arc(x + 5, y, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (shape === 'ring') {
      ctx.beginPath();
      ctx.arc(x + 5, y, 5, 0, Math.PI * 2);
      ctx.stroke();
    } else if (shape === 'box') ctx.fillRect(x, y - 4, 10, 8);
    else {
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 14, y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(label, x + 20, y);
    x += 32 + ctx.measureText(label).width;
  }
}
