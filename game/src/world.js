// The world: one fixed step advances the sky, the skiff and the rules. It owns no drawing
// and no sound — it returns event flags and the main loop plays the sounds.
import { FIELD, SHARD, SKIFF, WAVE } from './config.js';
import { createShards, KIND_COMET, KIND_STAR, KIND_STORM, KIND_VOID } from './shards.js';
import { createSkiff } from './skiff.js';
import { createScore } from './score.js';

export const EVENT_CATCH = 1;
export const EVENT_HIT = 2;
export const EVENT_WAVE = 4;
export const EVENT_OVER = 8;

export function createWorld(random) {
  const shards = createShards(random);
  const skiff = createSkiff();
  const score = createScore();
  const state = {
    shards,
    skiff,
    score,
    time: 0,
    wind: 0,
    invulnerable: 0,
    banner: 0,
    flash: 0,
    deathCause: '',
    floaters: [],
    over: false,
  };

  function isEdge(x) {
    const lane = FIELD.width * SHARD.edgeLane;
    return x < lane || x > FIELD.width - lane;
  }

  function overlapsBox(item, box) {
    const r = item.size / 2;
    return (
      item.x + r > box.x &&
      item.x - r < box.x + box.width &&
      item.y + r > box.y &&
      item.y - r < box.y + box.height
    );
  }

  function addFloater(x, y, text, color) {
    state.floaters.push({ x, y, text, color, ttl: 1.1 });
  }

  return {
    state,
    reset() {
      score.reset();
      shards.clear();
      skiff.reset();
      state.time = 0;
      state.wind = 0;
      state.invulnerable = 0;
      state.banner = 0;
      state.flash = 0;
      state.deathCause = '';
      state.floaters.length = 0;
      state.over = false;
    },
    /**
     * Advance one fixed step. `input` is { direction, pointerX }; `ambient` is true on the
     * title screen, where the sky drifts but nothing scores and nothing can hurt you.
     * Returns EVENT_* flags.
     */
    step(dt, input, ambient) {
      if (state.over) return 0;
      state.time += dt;
      state.wind = score.wave >= SHARD.windFromWave ? Math.sin(state.time * 0.4) * 80 : 0;

      skiff.step(dt, input.direction, input.pointerX ?? null);

      if (ambient) {
        shards.spawn(1, dt);
        shards.step(dt, 0);
        return 0;
      }

      if (state.banner > 0) {
        state.banner = Math.max(0, state.banner - dt);
      } else {
        shards.spawn(score.wave, dt);
      }

      const grounded = shards.step(dt, state.wind);
      for (const item of grounded) {
        if (item.kind === KIND_STAR || item.kind === KIND_COMET) {
          if (score.combo > 0) addFloater(item.x, FIELD.ridgeY - 24, 'MISSED', '#93a0c4');
          score.missStar();
        }
      }

      let events = 0;
      const box = skiff.catchBox();
      const items = shards.items;
      for (let i = items.length - 1; i >= 0; i -= 1) {
        const item = items[i];
        if (!overlapsBox(item, box)) continue;
        if (item.kind === KIND_STAR || item.kind === KIND_COMET) {
          const edge = isEdge(item.x);
          const points = score.addCatch(item.kind, edge);
          addFloater(item.x, item.y, `+${points}${edge ? ' EDGE!' : ''}`, item.kind === KIND_COMET ? '#fbbf24' : '#67e8f9');
          items.splice(i, 1);
          events |= EVENT_CATCH;
          if (score.caught >= score.quota) {
            score.waveCleared();
            state.banner = WAVE.bannerSeconds;
            shards.clear();
            events |= EVENT_WAVE;
            break;
          }
        } else if (state.invulnerable <= 0) {
          score.loseLife();
          state.deathCause = item.kind === KIND_VOID ? 'VOID SHARD' : 'STORM ORB';
          state.flash = 0.6;
          state.invulnerable = SKIFF.invulnerable;
          addFloater(item.x, item.y, state.deathCause, '#ef4444');
          items.splice(i, 1);
          events |= EVENT_HIT;
          if (score.lives <= 0) {
            state.over = true;
            state.flash = 0; // the game-over screen speaks for itself
            events |= EVENT_OVER;
          }
        }
      }

      if (state.invulnerable > 0) state.invulnerable -= dt;
      if (state.flash > 0) state.flash -= dt;
      for (let i = state.floaters.length - 1; i >= 0; i -= 1) {
        const floater = state.floaters[i];
        floater.ttl -= dt;
        floater.y -= 26 * dt;
        if (floater.ttl <= 0) state.floaters.splice(i, 1);
      }
      return events;
    },
  };
}
