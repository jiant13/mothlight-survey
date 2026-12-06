// Starts Mothlight: fits the canvas to the window (sharp on high-density screens), wires input,
// and runs the frame loop, or, with ?shot=<name>, stages one screenshot scene and draws it once.
import { VIEW } from './config.js';
import { createInput } from './core/input.js';
import { createGame, updateGame } from './game.js';
import { createBackdrop } from './render/backdrop.js';
import { drawFrame } from './render/frame.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('view');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  const cssWidth = Math.floor(VIEW.width * scale);
  const cssHeight = Math.floor(VIEW.height * scale);
  const density = window.devicePixelRatio || 1;
  canvas.style.width = `${cssWidth}px`;
  canvas.style.height = `${cssHeight}px`;
  canvas.width = Math.round(cssWidth * density);
  canvas.height = Math.round(cssHeight * density);
  ctx.setTransform(canvas.width / VIEW.width, 0, 0, canvas.height / VIEW.height, 0, 0);
}

const input = createInput(canvas);
const game = createGame(input);
const backdrop = createBackdrop();
const shot = new URLSearchParams(window.location.search).get('shot');

fitCanvas();
if (shot) {
  stageShot(shot, game);
  const still = () => {
    fitCanvas();
    drawFrame(ctx, game, backdrop);
  };
  window.addEventListener('resize', still);
  still();
} else {
  window.addEventListener('resize', fitCanvas);
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    updateGame(game, dt);
    drawFrame(ctx, game, backdrop);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
