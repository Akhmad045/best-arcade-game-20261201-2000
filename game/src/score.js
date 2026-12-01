// Score, combo, lives and waves. One rule: bright catches build the combo, and the combo
// is the multiplier — risk pays, because comets and edge catches are worth more per catch.
import { COMBO, LIVES, SHARD, WAVE } from './config.js';

export function createScore() {
  const state = {
    score: 0,
    combo: 0,
    multiplier: 1,
    lives: LIVES,
    wave: 1,
    caught: 0,
    quota: WAVE.quota(1),
    best: 0,
  };

  function refreshMultiplier() {
    state.multiplier = Math.min(1 + Math.floor(state.combo / COMBO.perLevel), COMBO.maxMultiplier);
  }

  return {
    get score() { return state.score; },
    get combo() { return state.combo; },
    get multiplier() { return state.multiplier; },
    get lives() { return state.lives; },
    get wave() { return state.wave; },
    get caught() { return state.caught; },
    get quota() { return state.quota; },
    get best() { return state.best; },
    set best(value) { state.best = value; },
    /** Catch a bright shard: base points × combo multiplier × 2 on an edge lane. */
    addCatch(kind, edge) {
      const base = kind === 'comet' ? SHARD.cometPoints : SHARD.starPoints;
      const points = base * state.multiplier * (edge ? 2 : 1);
      state.score += points;
      state.combo += 1;
      state.caught += 1;
      refreshMultiplier();
      return points;
    },
    /** A bright shard reached the ground: the streak breaks, the score stays. */
    missStar() {
      state.combo = 0;
      refreshMultiplier();
    },
    /** A void touch: one lantern out, streak broken. */
    loseLife() {
      state.lives -= 1;
      state.combo = 0;
      refreshMultiplier();
    },
    /** The wave quota is met: bonus, next wave, fresh quota. */
    waveCleared() {
      state.score += WAVE.clearBonus(state.wave);
      state.wave += 1;
      state.caught = 0;
      state.quota = WAVE.quota(state.wave);
    },
    reset() {
      state.score = 0;
      state.combo = 0;
      state.multiplier = 1;
      state.lives = LIVES;
      state.wave = 1;
      state.caught = 0;
      state.quota = WAVE.quota(1);
    },
  };
}
