// Procedural WebAudio sounds: no audio files, everything is synthesised. The catch chime
// rises in pitch with the combo, so a long streak sounds like climbing. Safe to call in
// Node tests: with no AudioContext it is a silent no-op.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context) return context;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      context = new AC();
    } catch {
      return null;
    }
    return context;
  }

  function tone(freq, duration, type, volume, when = 0) {
    const ctx = ensure();
    if (!ctx || muted) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(volume, ctx.currentTime + when);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + duration);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + when);
      osc.stop(ctx.currentTime + when + duration);
    } catch {
      // Audio must never break the game.
    }
  }

  return {
    /** A bright catch: pitch climbs with the combo (base 520 Hz, +24 Hz a step, capped). */
    catchNote(combo) {
      const step = Math.min(combo, 24);
      tone(520 + step * 24, 0.16, 'sine', 0.16);
      tone(780 + step * 24, 0.12, 'sine', 0.08, 0.02);
    },
    /** A golden comet: a two-note sparkle. */
    cometNote() {
      tone(1046, 0.14, 'triangle', 0.18);
      tone(1568, 0.2, 'triangle', 0.12, 0.06);
    },
    /** A void hit: a low thud. */
    voidHit() {
      tone(110, 0.3, 'sawtooth', 0.22);
      tone(55, 0.4, 'square', 0.14, 0.05);
    },
    /** A wave cleared: a short rising fanfare. */
    waveClear() {
      [523, 659, 784, 1046].forEach((freq, i) => tone(freq, 0.18, 'triangle', 0.14, i * 0.07));
    },
    /** Game over: a short falling phrase. */
    gameOver() {
      [392, 330, 262, 196].forEach((freq, i) => tone(freq, 0.25, 'triangle', 0.14, i * 0.12));
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
  };
}
