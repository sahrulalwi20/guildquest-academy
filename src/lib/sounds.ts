// Web Audio API sound effects — no external files needed

let audioCtx: AudioContext | null = null;

function getCtx() {
  if (!audioCtx) audioCtx = new AudioContext();
  return audioCtx;
}

/* ── Background Music (procedural fantasy loop) ── */

let bgmPlaying = false;
let bgmNodes: { oscs: OscillatorNode[]; gains: GainNode[]; master: GainNode } | null = null;
let bgmInterval: ReturnType<typeof setInterval> | null = null;

export function isBgmPlaying() {
  return bgmPlaying;
}

export function toggleBgm(): boolean {
  if (bgmPlaying) {
    stopBgm();
    return false;
  } else {
    startBgm();
    return true;
  }
}

function startBgm() {
  const ctx = getCtx();
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.08, ctx.currentTime);
  master.connect(ctx.destination);

  // Warm pad chord: C4-E4-G4-B4
  const freqs = [261.6, 329.6, 392.0, 493.9];
  const oscs: OscillatorNode[] = [];
  const gains: GainNode[] = [];

  freqs.forEach((freq) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    osc.connect(gain);
    gain.connect(master);
    osc.start();
    oscs.push(osc);
    gains.push(gain);
  });

  // Gentle arpeggio melody on top
  const melody = [523, 659, 784, 659, 523, 784, 1047, 784, 659, 523, 392, 523];
  let noteIdx = 0;

  bgmInterval = setInterval(() => {
    const melodyOsc = ctx.createOscillator();
    const melodyGain = ctx.createGain();
    melodyOsc.type = "triangle";
    melodyOsc.frequency.setValueAtTime(melody[noteIdx % melody.length], ctx.currentTime);
    melodyGain.gain.setValueAtTime(0.12, ctx.currentTime);
    melodyGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    melodyOsc.connect(melodyGain);
    melodyGain.connect(master);
    melodyOsc.start();
    melodyOsc.stop(ctx.currentTime + 0.85);
    noteIdx++;
  }, 900);

  bgmNodes = { oscs, gains, master };
  bgmPlaying = true;
}

function stopBgm() {
  if (bgmNodes) {
    bgmNodes.oscs.forEach((o) => { try { o.stop(); } catch (_) {} });
    bgmNodes.master.disconnect();
    bgmNodes = null;
  }
  if (bgmInterval) {
    clearInterval(bgmInterval);
    bgmInterval = null;
  }
  bgmPlaying = false;
}

/** Typewriter keystroke sound */
export function playTypeSound() {
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const noise = ctx.createOscillator();
  const noiseGain = ctx.createGain();

  // Click tone
  osc.type = "square";
  osc.frequency.setValueAtTime(600 + Math.random() * 200, ctx.currentTime);
  gain.gain.setValueAtTime(0.04, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.04);

  // Subtle click texture
  noise.type = "sawtooth";
  noise.frequency.setValueAtTime(150 + Math.random() * 100, ctx.currentTime);
  noiseGain.gain.setValueAtTime(0.02, ctx.currentTime);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.02);
  noise.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(ctx.currentTime);
  noise.stop(ctx.currentTime + 0.03);
}

/** Short coin/XP pickup sound */
export function playCoinSound() {
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.type = "sine";
  osc.frequency.setValueAtTime(880, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.08);
  osc.frequency.exponentialRampToValueAtTime(2200, ctx.currentTime + 0.15);

  gain.gain.setValueAtTime(0.25, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);

  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.25);
}

/** Fanfare for mission complete */
export function playFanfare() {
  const ctx = getCtx();
  const notes = [523, 659, 784, 1047]; // C5 E5 G5 C6
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = "triangle";
    const t = ctx.currentTime + i * 0.12;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.4);

    osc.start(t);
    osc.stop(t + 0.4);
  });
}

/** Slash / sword strike SFX */
export function playSlashSound() {
  const ctx = getCtx();
  // Noise-like burst via detuned sawtooth
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(800 + Math.random() * 400, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.12);
  gain.gain.setValueAtTime(0.18, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.15);

  // High-pitched metallic ring
  const ring = ctx.createOscillator();
  const ringGain = ctx.createGain();
  ring.type = "square";
  ring.frequency.setValueAtTime(2200 + Math.random() * 600, ctx.currentTime);
  ring.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.08);
  ringGain.gain.setValueAtTime(0.06, ctx.currentTime);
  ringGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
  ring.connect(ringGain);
  ringGain.connect(ctx.destination);
  ring.start(ctx.currentTime);
  ring.stop(ctx.currentTime + 0.1);
}

/** Heavy impact / explosion when boss takes final damage */
export function playImpactSound() {
  const ctx = getCtx();

  // Low rumble boom
  const boom = ctx.createOscillator();
  const boomGain = ctx.createGain();
  boom.type = "sine";
  boom.frequency.setValueAtTime(80, ctx.currentTime);
  boom.frequency.exponentialRampToValueAtTime(20, ctx.currentTime + 0.4);
  boomGain.gain.setValueAtTime(0.3, ctx.currentTime);
  boomGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
  boom.connect(boomGain);
  boomGain.connect(ctx.destination);
  boom.start(ctx.currentTime);
  boom.stop(ctx.currentTime + 0.5);

  // Crunch / distortion layer
  const crunch = ctx.createOscillator();
  const crunchGain = ctx.createGain();
  crunch.type = "sawtooth";
  crunch.frequency.setValueAtTime(200, ctx.currentTime);
  crunch.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.25);
  crunchGain.gain.setValueAtTime(0.15, ctx.currentTime);
  crunchGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
  crunch.connect(crunchGain);
  crunchGain.connect(ctx.destination);
  crunch.start(ctx.currentTime);
  crunch.stop(ctx.currentTime + 0.3);

  // High shatter accent
  const shatter = ctx.createOscillator();
  const shatterGain = ctx.createGain();
  shatter.type = "square";
  shatter.frequency.setValueAtTime(1200 + Math.random() * 400, ctx.currentTime);
  shatter.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.15);
  shatterGain.gain.setValueAtTime(0.08, ctx.currentTime);
  shatterGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
  shatter.connect(shatterGain);
  shatterGain.connect(ctx.destination);
  shatter.start(ctx.currentTime);
  shatter.stop(ctx.currentTime + 0.18);
}

/** Epic level-up fanfare */
export function playLevelUp() {
  const ctx = getCtx();
  const melody = [
    { freq: 523, time: 0 },
    { freq: 659, time: 0.1 },
    { freq: 784, time: 0.2 },
    { freq: 1047, time: 0.3 },
    { freq: 1319, time: 0.45 },
    { freq: 1568, time: 0.55 },
  ];
  melody.forEach(({ freq, time }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = "square";
    const t = ctx.currentTime + time;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.5);

    osc.start(t);
    osc.stop(t + 0.5);
  });

  // Add a warm pad underneath
  const pad = ctx.createOscillator();
  const padGain = ctx.createGain();
  pad.connect(padGain);
  padGain.connect(ctx.destination);
  pad.type = "sine";
  pad.frequency.setValueAtTime(262, ctx.currentTime);
  padGain.gain.setValueAtTime(0.1, ctx.currentTime);
  padGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.2);
  pad.start(ctx.currentTime);
  pad.stop(ctx.currentTime + 1.2);
}

/** Attendance: Hadir — cheerful chime */
export function playPresentSound() {
  const ctx = getCtx();
  const notes = [659, 784, 1047];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "sine";
    const t = ctx.currentTime + i * 0.08;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.25);
    osc.start(t);
    osc.stop(t + 0.25);
  });
}

/** Attendance: Izin — soft horn-like tone */
export function playIzinSound() {
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = "triangle";
  osc.frequency.setValueAtTime(440, ctx.currentTime);
  osc.frequency.linearRampToValueAtTime(392, ctx.currentTime + 0.3);
  gain.gain.setValueAtTime(0.15, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.35);
}

/** Attendance: Sakit — gentle low tone */
export function playSickSound() {
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = "sine";
  osc.frequency.setValueAtTime(330, ctx.currentTime);
  osc.frequency.linearRampToValueAtTime(262, ctx.currentTime + 0.4);
  gain.gain.setValueAtTime(0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.45);
}

/** Attendance: Alpha — warning buzz */
export function playAlphaSound() {
  const ctx = getCtx();
  [0, 0.12].forEach((delay) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "square";
    const t = ctx.currentTime + delay;
    osc.frequency.setValueAtTime(200, t);
    gain.gain.setValueAtTime(0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
    osc.start(t);
    osc.stop(t + 0.1);
  });
}

/* ── Monster Defeat Explosion Sound ── */
export function playExplosionSound() {
  const ctx = getCtx();
  const now = ctx.currentTime;

  // Layer 1: low rumble (noise-like via detuned oscillators)
  [40, 55, 70].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq + i * 10, now);
    osc.frequency.exponentialRampToValueAtTime(20, now + 0.8);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    osc.start(now);
    osc.stop(now + 0.9);
  });

  // Layer 2: sharp impact crack
  const crack = ctx.createOscillator();
  const crackGain = ctx.createGain();
  crack.connect(crackGain);
  crackGain.connect(ctx.destination);
  crack.type = "square";
  crack.frequency.setValueAtTime(800, now);
  crack.frequency.exponentialRampToValueAtTime(60, now + 0.15);
  crackGain.gain.setValueAtTime(0.2, now);
  crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
  crack.start(now);
  crack.stop(now + 0.2);

  // Layer 3: debris scatter (short high pops)
  [0.1, 0.15, 0.22, 0.28, 0.35].forEach((delay) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "triangle";
    const t = now + delay;
    const freq = 300 + Math.random() * 600;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.3, t + 0.08);
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.start(t);
    osc.stop(t + 0.1);
  });

  // Layer 4: victory chime after explosion
  [523, 659, 784].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "sine";
    const t = now + 0.5 + i * 0.12;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    osc.start(t);
    osc.stop(t + 0.4);
  });
}
