// Web Audio API sound effects — no external files needed

let audioCtx: AudioContext | null = null;

function getCtx() {
  if (!audioCtx) audioCtx = new AudioContext();
  return audioCtx;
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
