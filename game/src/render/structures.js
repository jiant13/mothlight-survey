// The made things of the Quiet Reach: the carrier Long Patience, the derelict probe, the singing
// relay, the miner's cache, the beacons and the Lantern itself. Beacons and the Lantern glow
// whether or not they are known yet: they are the lights the survey follows.

function glow(ctx, x, y, radius, rgb, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, `rgba(${rgb},${alpha})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function drawCarrier(ctx, time) {
  ctx.fillStyle = '#2a3048';
  ctx.fillRect(-120, -9, 230, 18);
  ctx.fillStyle = '#d9dcea';
  ctx.beginPath();
  ctx.moveTo(130, 0);
  ctx.lineTo(96, -20);
  ctx.lineTo(40, -20);
  ctx.lineTo(40, 20);
  ctx.lineTo(96, 20);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = i % 2 ? '#b9bfd3' : '#9ea6bf';
    ctx.fillRect(-100 + i * 34, -16, 28, 32);
  }
  ctx.strokeStyle = '#c7cde0';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(-40, 0, 16, 52, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#58607e';
  ctx.fillRect(-150, -14, 30, 28);
  glow(ctx, -160, 0, 34, '120,200,255', 0.55);
  ctx.fillStyle = '#ffd88a';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(48 + i * 8, -4, 4, 3);
  const blink = Math.sin(time * 3) > 0.6;
  if (blink) {
    glow(ctx, 130, 0, 16, '255,90,90', 0.9);
    glow(ctx, -120, -12, 12, '90,255,160', 0.9);
  }
}

function drawDerelict(ctx, time) {
  ctx.rotate(time * 0.15);
  ctx.fillStyle = '#7d7a72';
  ctx.fillRect(-10, -8, 20, 16);
  ctx.fillStyle = '#3b4a66';
  ctx.fillRect(-34, -5, 22, 10);
  ctx.save();
  ctx.translate(12, -2);
  ctx.rotate(0.5);
  ctx.fillStyle = '#3b4a66';
  ctx.fillRect(0, -5, 14, 10);
  ctx.restore();
  ctx.strokeStyle = '#b8b2a4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(4, -14, 9, Math.PI * 0.1, Math.PI * 0.9, true);
  ctx.stroke();
  if (Math.sin(time * 2.2) > 0.3) glow(ctx, 0, 0, 12, '255,80,70', 0.8);
}

function drawRelay(ctx, time, singing) {
  ctx.strokeStyle = '#9fa8c2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.lineTo(0, -30);
  ctx.stroke();
  for (const [y, size] of [[-26, 12], [-6, 16], [16, 10]]) {
    ctx.fillStyle = '#cfd5e6';
    ctx.beginPath();
    ctx.ellipse(6, y, size * 0.45, size, 0, -Math.PI / 2, Math.PI / 2);
    ctx.fill();
  }
  if (singing) {
    ctx.strokeStyle = 'rgba(95,230,210,0.6)';
    ctx.lineWidth = 2;
    for (let k = 0; k < 3; k += 1) {
      const r = ((time * 40 + k * 22) % 66) + 12;
      ctx.globalAlpha = 1 - r / 78;
      ctx.beginPath();
      ctx.arc(10, -6, r, -0.7, 0.7);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

function drawCache(ctx, time) {
  ctx.rotate(time * 0.08);
  ctx.fillStyle = '#6e6258';
  ctx.beginPath();
  for (let k = 0; k < 9; k += 1) {
    const a = (k / 9) * Math.PI * 2;
    const r = 36 + ((k * 7) % 5) * 2;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.8);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e4e7ef';
  ctx.fillRect(-14, -10, 28, 20);
  ctx.fillStyle = '#ffb648';
  ctx.fillRect(-14, -3, 28, 6);
}

function drawBeacon(ctx, time) {
  const pulse = 0.6 + Math.sin(time * 2.6) * 0.4;
  glow(ctx, 0, 0, 90, '255,190,90', 0.35 * pulse);
  glow(ctx, 0, 0, 26, '255,230,170', 0.9);
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(8, 0);
  ctx.lineTo(0, 12);
  ctx.lineTo(-8, 0);
  ctx.closePath();
  ctx.fill();
}

function drawLantern(ctx, time) {
  glow(ctx, 0, 0, 420, '255,190,100', 0.22);
  glow(ctx, 0, 0, 200, '255,210,140', 0.25);
  ctx.fillStyle = '#04050c';
  ctx.beginPath();
  ctx.arc(0, 0, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 130, 0, Math.PI * 2);
  ctx.stroke();
  const lamps = 12;
  for (let i = 0; i < lamps; i += 1) {
    const a = (i / lamps) * Math.PI * 2 + time * 0.12;
    const x = Math.cos(a) * 130;
    const y = Math.sin(a) * 130;
    const flicker = 0.75 + Math.sin(time * 3 + i * 1.7) * 0.25;
    glow(ctx, x, y, 34, '255,200,110', 0.7 * flicker);
    ctx.fillStyle = '#fff1d0';
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Draws one made structure at a screen point. `state` carries what changes its look. */
export function drawStructure(ctx, body, sx, sy, time, state) {
  ctx.save();
  ctx.translate(sx, sy);
  if (body.kind === 'carrier') drawCarrier(ctx, time);
  else if (body.kind === 'derelict') drawDerelict(ctx, time);
  else if (body.kind === 'relay') drawRelay(ctx, time, state.surveyed);
  else if (body.kind === 'cache') drawCache(ctx, time);
  else if (body.kind === 'beacon') drawBeacon(ctx, time + body.seed);
  else if (body.kind === 'lantern') drawLantern(ctx, time);
  ctx.restore();
}

/** Whether a body glows in the dark before it is known: the lights the survey follows. */
export function shinesUnknown(body) {
  return body.kind === 'beacon' || body.kind === 'lantern';
}
