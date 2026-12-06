// Keyboard and mouse, read in the game's own 1280x800 coordinates whatever the window size.
import { VIEW } from '../config.js';

const GAME_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab']);

export function createInput(canvas) {
  const held = new Set();
  const events = [];
  const mouse = { x: VIEW.width / 2, y: VIEW.height / 2, inside: false, down: false };

  function toView(event) {
    const box = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / box.width) * VIEW.width,
      y: ((event.clientY - box.top) / box.height) * VIEW.height,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (GAME_KEYS.has(event.code)) event.preventDefault();
    if (!event.repeat) events.push({ type: 'key', code: event.code });
    held.add(event.code);
  });
  window.addEventListener('keyup', (event) => held.delete(event.code));
  window.addEventListener('blur', () => held.clear());

  canvas.addEventListener('mousemove', (event) => {
    Object.assign(mouse, toView(event), { inside: true });
  });
  canvas.addEventListener('mouseleave', () => { mouse.inside = false; mouse.down = false; });
  canvas.addEventListener('mousedown', (event) => {
    const at = toView(event);
    mouse.down = event.button === 0;
    events.push({ type: 'click', button: event.button === 2 ? 'right' : 'left', ...at });
  });
  window.addEventListener('mouseup', () => { mouse.down = false; });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    events.push({ type: 'wheel', delta: Math.sign(event.deltaY) });
  }, { passive: false });

  return {
    mouse,
    isHeld: (...codes) => codes.some((code) => held.has(code)),
    drain() {
      return events.splice(0, events.length);
    },
  };
}
