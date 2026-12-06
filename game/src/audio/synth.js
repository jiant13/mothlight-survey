// Every sound is made on the spot with Web Audio, so nothing is loaded: an engine rumble that
// follows the throttle, a scan sweep, answering pings, a discovery chord, docking and alarms.

let audio = null;
let engine = null;

function noiseBuffer(seconds) {
  const buffer = audio.createBuffer(1, audio.sampleRate * seconds, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  return buffer;
}

/** Starts audio on the first key or click (browsers wait for one), with the engine idling. */
export function wakeAudio() {
  if (audio) {
    if (audio.state === 'suspended') audio.resume();
    return;
  }
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  audio = new Context();
  const source = audio.createBufferSource();
  source.buffer = noiseBuffer(2);
  source.loop = true;
  const filter = audio.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 340;
  engine = audio.createGain();
  engine.gain.value = 0;
  source.connect(filter).connect(engine).connect(audio.destination);
  source.start();
  for (const freq of [55, 82.4]) {
    const drone = audio.createOscillator();
    drone.frequency.value = freq;
    const level = audio.createGain();
    level.gain.value = 0.018;
    drone.connect(level).connect(audio.destination);
    drone.start();
  }
}

/** Sets the engine rumble, 0 (silent) to 1 (full burn). */
export function setEngine(level) {
  if (!engine) return;
  engine.gain.setTargetAtTime(level * 0.2, audio.currentTime, 0.06);
}

function tone(freq, seconds, { type = 'sine', volume = 0.14, slideTo = null, delay = 0 } = {}) {
  const start = audio.currentTime + delay;
  const osc = audio.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
  const level = audio.createGain();
  level.gain.setValueAtTime(0.0001, start);
  level.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  level.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(level).connect(audio.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

function thump(seconds, volume) {
  const source = audio.createBufferSource();
  source.buffer = noiseBuffer(seconds);
  const filter = audio.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 180;
  const level = audio.createGain();
  level.gain.setValueAtTime(volume, audio.currentTime);
  level.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + seconds);
  source.connect(filter).connect(level).connect(audio.destination);
  source.start();
}

const SOUNDS = {
  scan: () => tone(260, 0.7, { type: 'triangle', slideTo: 1400, volume: 0.1 }),
  answer: () => tone(1320, 0.25, { volume: 0.08 }),
  answerNew: () => { tone(988, 0.2, { volume: 0.09 }); tone(1480, 0.35, { volume: 0.08, delay: 0.08 }); },
  discover: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.6, { type: 'triangle', volume: 0.1, delay: i * 0.09 })),
  source: () => [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 1.4, { type: 'triangle', volume: 0.09, delay: i * 0.14 })),
  dock: () => { tone(440, 0.3, { volume: 0.1 }); tone(660, 0.45, { volume: 0.1, delay: 0.18 }); },
  lowFuel: () => { tone(880, 0.12, { type: 'square', volume: 0.05 }); tone(880, 0.12, { type: 'square', volume: 0.05, delay: 0.2 }); },
  bump: () => thump(0.3, 0.5),
  land: () => thump(0.6, 0.6),
  hop: () => tone(180, 0.25, { type: 'sawtooth', slideTo: 90, volume: 0.06 }),
  sample: () => { tone(660, 0.15, { volume: 0.1 }); tone(990, 0.3, { volume: 0.1, delay: 0.1 }); },
  click: () => tone(720, 0.06, { type: 'square', volume: 0.04 }),
};

export function playSound(name) {
  if (!audio || !SOUNDS[name]) return;
  SOUNDS[name]();
}
