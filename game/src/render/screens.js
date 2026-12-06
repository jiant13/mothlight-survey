// The two full screens: the title, with Wick drifting past Orrin and the premise in one breath,
// and the debrief, where the filed data, the rank and the finds of the survey are read back.
import { FONT, MISSION, PALETTE, VIEW, font } from '../config.js';
import { bodyById } from '../world/sector.js';
import { drawPlanet } from './planets.js';
import { drawWick } from './shipArt.js';
import { KIND_COLOR, caption, drawPanel, fitText, roundedRect } from './panel.js';

function paragraph(ctx, lines, x, y, size, color, lineHeight) {
  ctx.font = font(size, 500);
  ctx.fillStyle = color;
  ctx.textBaseline = 'top';
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight));
}

function keyPill(ctx, text, x, y) {
  ctx.font = font(16, 700);
  const w = ctx.measureText(text).width + 40;
  roundedRect(ctx, x, y, w, 48, 24);
  ctx.fillStyle = PALETTE.amber;
  ctx.fill();
  ctx.fillStyle = '#1a1206';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 20, y + 25);
}

/** The title screen, drawn over the moving sky. */
export function drawTitleScreen(ctx, time) {
  const orrin = bodyById('orrin');
  drawPlanet(ctx, orrin, 1060, 650, time);
  drawWick(ctx, 880 + Math.sin(time * 0.5) * 18, 330 + Math.sin(time * 0.8) * 10, -0.35, { flame: 0.75, time, scale: 3.2 });

  const x = 112;
  caption(ctx, 'A SURVEY IN THE DARK', x, 168, PALETTE.amber);
  ctx.save();
  ctx.font = font(96, 800);
  ctx.letterSpacing = '6px';
  ctx.fillStyle = PALETTE.ink;
  ctx.textBaseline = 'top';
  ctx.fillText('MOTHLIGHT', x - 4, 192);
  ctx.restore();
  ctx.font = font(26, 500);
  ctx.fillStyle = PALETTE.teal;
  ctx.textBaseline = 'top';
  ctx.fillText('Survey of the Quiet Reach', x, 300);
  paragraph(ctx, [
    `The carrier Long Patience waits at the edge of the Reach for ${MISSION.days} days.`,
    'Fly the survey moth Wick, scan the dark, and follow the',
    'lights to whatever lit them. Then bring the data home.',
  ], x, 352, 17, PALETTE.muted, 26);
  keyPill(ctx, 'Press Enter to launch', x, 456);

  const keys = [['W / ↑', 'thrust'], ['A  D', 'turn'], ['S', 'brake'], ['Space', 'scan'], ['E', 'survey, dock, land'], ['M', 'sector chart']];
  keys.forEach(([key, what], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const kx = x + col * 232;
    const ky = 544 + row * 28;
    ctx.font = font(13, 700, FONT.mono);
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(key, kx, ky);
    ctx.font = font(13, 500);
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(what, kx + 72, ky);
  });
}

/** The debrief: score, rank, the three numbers that matter, and the finds that made them. */
export function drawDebrief(ctx, report, time) {
  ctx.fillStyle = 'rgba(3,4,10,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const w = 752;
  const h = 600;
  const x = (VIEW.width - w) / 2;
  const y = (VIEW.height - h) / 2;
  drawPanel(ctx, x, y, w, h);
  const left = x + 40;
  caption(ctx, `SURVEY CLOSED  ·  DAY ${report.daysUsed}`, left, y + 32, PALETTE.amber);
  ctx.font = font(40, 800);
  ctx.fillStyle = PALETTE.ink;
  ctx.textBaseline = 'top';
  ctx.fillText(report.rank.title, left, y + 54);
  ctx.font = font(16, 500);
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(report.rank.line, left, y + 106);

  ctx.textAlign = 'right';
  ctx.font = font(56, 700, FONT.mono);
  ctx.fillStyle = PALETTE.amber;
  ctx.fillText(report.score.toLocaleString('en-US'), x + w - 40, y + 44);
  ctx.textAlign = 'left';
  caption(ctx, 'DATA FILED', x + w - 40, y + 108, PALETTE.muted, 'right');

  const stats = [
    ['WORLDS SURVEYED', String(report.surveyed)],
    ['DAYS USED', `${report.daysUsed} / ${MISSION.days}`],
    ['THE SOURCE', report.sourceFound ? 'Found' : 'Not found'],
  ];
  const cellW = (w - 80) / 3;
  stats.forEach(([label, value], i) => {
    const cx = left + i * cellW;
    roundedRect(ctx, cx, y + 148, cellW - 16, 76, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fill();
    caption(ctx, label, cx + 16, y + 162);
    ctx.font = font(26, 700);
    ctx.fillStyle = i === 2 && report.sourceFound ? PALETTE.amber : PALETTE.ink;
    ctx.textBaseline = 'top';
    ctx.fillText(value, cx + 16, y + 182);
  });

  caption(ctx, 'WHAT YOU FOUND', left, y + 252);
  report.finds.forEach((entry, i) => {
    const ey = y + 280 + i * 40;
    ctx.fillStyle = KIND_COLOR[entry.kind] ?? PALETTE.ink;
    ctx.beginPath();
    ctx.arc(left + 6, ey + 9, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = font(15, 700);
    ctx.fillStyle = PALETTE.ink;
    ctx.textBaseline = 'top';
    ctx.fillText(fitText(ctx, entry.title, 360), left + 22, ey);
    ctx.font = font(13, 600);
    ctx.fillStyle = PALETTE.teal;
    ctx.fillText(entry.gains.join('  ·  '), left + 400, ey + 2);
  });
  if (report.finds.length === 0) {
    ctx.font = font(15, 500);
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Nothing surveyed this time.', left + 22, y + 280);
  }
  if (report.halved > 0) {
    ctx.font = font(13, 600);
    ctx.fillStyle = PALETTE.rose;
    ctx.fillText(`The carrier jumped before you docked: only ${report.halved} of your carried data was saved.`, left, y + h - 92);
  }
  const pulse = 0.75 + Math.sin(time * 3) * 0.25;
  ctx.globalAlpha = pulse;
  keyPill(ctx, 'Press Enter to fly again', left, y + h - 72);
  ctx.globalAlpha = 1;
}
