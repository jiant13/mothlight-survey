// The rover's instruments: battery, sites sampled, data held and days left, in the same glass
// strip and type scale as the flight instruments, so landing feels like the same ship.
import { FONT, PALETTE, font } from '../config.js';
import { daysLeft } from '../mission/missionState.js';
import { sampledCount } from '../surface/expedition.js';
import { MARGIN, caption, drawPanel, roundedRect } from './panel.js';

const CELLS = [
  { key: 'battery', label: 'ROVER BATTERY', w: 232 },
  { key: 'sites', label: 'SITES', w: 120 },
  { key: 'held', label: 'DATA HELD', w: 128 },
  { key: 'days', label: 'DAYS LEFT', w: 128 },
];

function value(ctx, text, x, y, color) {
  ctx.font = font(28, 700, FONT.mono);
  ctx.fillStyle = color;
  ctx.textBaseline = 'top';
  ctx.fillText(text, x, y);
}

export function drawSurfaceStrip(ctx, expedition, mission, time) {
  const width = CELLS.reduce((sum, cell) => sum + cell.w, 0);
  const y = MARGIN;
  drawPanel(ctx, MARGIN, y, width, 80);
  let x = MARGIN;
  for (const [index, cell] of CELLS.entries()) {
    const left = x + 16;
    caption(ctx, cell.label, left, y + 14);
    if (cell.key === 'battery') {
      const share = expedition.battery / expedition.world.battery;
      const low = share < 0.25;
      value(ctx, `${Math.round(share * 100)}%`, left, y + 30, low ? PALETTE.rose : PALETTE.ink);
      roundedRect(ctx, left + 96, y + 44, cell.w - 96 - 32, 6, 3);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fill();
      roundedRect(ctx, left + 96, y + 44, Math.max(6, (cell.w - 128) * share), 6, 3);
      ctx.fillStyle = low && Math.sin(time * 8) > 0 ? PALETTE.rose : PALETTE.teal;
      ctx.fill();
    } else if (cell.key === 'sites') {
      value(ctx, `${sampledCount(expedition)}/${expedition.sites.length}`, left, y + 30, PALETTE.amber);
    } else if (cell.key === 'held') {
      value(ctx, String(mission.dataCarried), left, y + 30, PALETTE.amber);
    } else {
      value(ctx, String(Math.ceil(daysLeft(mission))), left, y + 30, PALETTE.ink);
    }
    x += cell.w;
    if (index < CELLS.length - 1) {
      ctx.fillStyle = PALETTE.panelEdge;
      ctx.fillRect(x, y + 16, 1, 48);
    }
  }
}

export function drawSurfaceControls(ctx, x, y) {
  const lines = [['A D', 'drive'], ['W', 'hop'], ['Space', 'scan'], ['E', 'sample / lift off']];
  ctx.textBaseline = 'top';
  lines.forEach(([key, what], i) => {
    ctx.font = font(12, 700, FONT.mono);
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'right';
    ctx.fillText(key, x, y + i * 20);
    ctx.font = font(12, 500);
    ctx.fillStyle = PALETTE.muted;
    ctx.textAlign = 'left';
    ctx.fillText(what, x + 8, y + i * 20);
  });
}
