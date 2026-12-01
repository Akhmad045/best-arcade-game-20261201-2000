// The falling sky: star-shards to catch, golden comets to chase, void shards and storm orbs
// to dodge. Spawning is seeded, so the same seed gives the same sky.
import { FIELD, SHARD } from './config.js';

export const KIND_STAR = 'star';
export const KIND_COMET = 'comet';
export const KIND_VOID = 'void';
export const KIND_STORM = 'storm';

/** The most falling things alive at once. */
const MAX_ITEMS = 80;

export function createShards(random) {
  let timer = 0;
  let time = 0;
  const items = [];
  const spawned = { star: 0, comet: 0, void: 0, storm: 0 };

  function intervalFor(wave) {
    return Math.max(SHARD.interval - wave * SHARD.intervalPerWave, SHARD.minInterval);
  }

  function pickKind(wave) {
    const roll = random();
    if (wave >= SHARD.stormFromWave && roll < SHARD.stormChance) return KIND_STORM;
    if (roll < SHARD.stormChance + SHARD.cometChance) return KIND_COMET;
    const voidShare = Math.min(SHARD.voidShare + wave * SHARD.voidPerWave, SHARD.voidMax);
    if (roll < SHARD.stormChance + SHARD.cometChance + voidShare) return KIND_VOID;
    return KIND_STAR;
  }

  function spawnOne(wave) {
    if (items.length >= MAX_ITEMS) return;
    const kind = pickKind(wave);
    const speed = SHARD.baseSpeed + wave * SHARD.speedPerWave + random() * SHARD.speedJitter;
    const size = kind === KIND_COMET ? 30 : kind === KIND_STORM ? 34 : 22 + random() * 8;
    const item = {
      kind,
      x: 20 + random() * (FIELD.width - 40),
      y: -40,
      vx: 0,
      vy: kind === KIND_COMET ? speed * 1.7 : speed,
      size,
      phase: random() * Math.PI * 2,
      spin: random() * Math.PI * 2,
    };
    if (kind === KIND_STORM) item.vx = (random() < 0.5 ? -1 : 1) * (40 + random() * 50);
    items.push(item);
    spawned[kind === KIND_STAR ? 'star' : kind === KIND_COMET ? 'comet' : kind === KIND_VOID ? 'void' : 'storm'] += 1;
  }

  return {
    items,
    spawned,
    /** Spawn on schedule for this wave; call once a step. */
    spawn(wave, dt) {
      timer += dt;
      const interval = intervalFor(wave);
      while (timer >= interval) {
        timer -= interval;
        spawnOne(wave);
      }
    },
    /**
     * Move every shard one step; `wind` pushes them sideways. Returns the shards that
     * crossed the ridge line this step (the world counts bright ones as missed).
     */
    step(dt, wind) {
      time += dt;
      const grounded = [];
      for (let i = items.length - 1; i >= 0; i -= 1) {
        const item = items[i];
        if (item.kind === KIND_COMET) {
          item.vx = Math.sin(time * 5 + item.phase) * 190;
        } else if (item.kind === KIND_STORM) {
          item.vx += Math.sin(time * 2 + item.phase) * 30 * dt;
        }
        item.x += (item.vx + wind) * dt;
        item.y += item.vy * dt;
        item.spin += dt * 3;
        if (item.x < 8) item.x = 8;
        if (item.x > FIELD.width - 8) item.x = FIELD.width - 8;
        if (item.y >= FIELD.ridgeY) {
          grounded.push(item);
          items.splice(i, 1);
        }
      }
      return grounded;
    },
    /** Clear the sky (new game, wave banner). */
    clear() {
      items.length = 0;
      timer = 0;
    },
  };
}
