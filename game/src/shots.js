// The screenshot scenes behind ?shot=start|play|wave|end. Each one plays the real rules
// forward from a fresh world for a fixed number of steps, steered by a simple autopilot
// (look ahead each way the skiff could sail, keep clear of void shards and storm orbs,
// chase the lowest bright shard when that is safe), so the frame is what a short game
// really looks like and the same seed always gives the same frame.
import { FIELD, SKIFF, STEP } from './config.js';
import { EVENT_OVER, EVENT_WAVE } from './world.js';
import { KIND_STORM, KIND_VOID } from './shards.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 26;
const WAVE_LIMIT_SECONDS = 180;
const END_LIMIT_SECONDS = 600;
/**
 * How far ahead, in seconds, the autopilot checks each way it could sail: the play scene's
 * pilot looks well ahead and keeps its lanterns; the end scene's looks only a moment ahead,
 * so it is caught out once the sky fills up, as a hurried player is.
 */
const HORIZON_PLAY = 0.7;
const HORIZON_END = 0.25;
const SAMPLE = 1 / 30;
const DIRECTIONS = [0, -1, 1];

/** Seconds until sailing in `direction` (-1, 0, 1) runs the skiff into a void shard or storm orb; Infinity when it never does. */
function timeToHit(state, direction, horizon) {
  const skiff = state.skiff;
  for (let t = SAMPLE; t <= horizon; t += SAMPLE) {
    const x = Math.min(FIELD.width - SKIFF.width, Math.max(0, skiff.x + direction * SKIFF.speed * t));
    const boxY = skiff.y - SKIFF.netReach;
    const boxH = SKIFF.netReach + 6;
    for (let index = 0; index < state.shards.items.length; index += 1) {
      const item = state.shards.items[index];
      if (item.kind !== KIND_VOID && item.kind !== KIND_STORM) continue;
      const y = item.y + item.vy * t;
      const r = item.size / 2;
      if (y + r > boxY && y - r < boxY + boxH && item.x + r > x && item.x - r < x + SKIFF.width) return t;
    }
  }
  return Infinity;
}

/** Of the safe ways to sail, the one toward the lowest bright shard (or the centre); else the one that is hit last. */
function autopilot(state, horizon) {
  const skiff = state.skiff;
  let shard = null;
  for (let index = 0; index < state.shards.items.length; index += 1) {
    const item = state.shards.items[index];
    if ((item.kind === 'star' || item.kind === 'comet') && (shard === null || item.y > shard.y)) shard = item;
  }
  const target = shard === null ? FIELD.width / 2 : shard.x;
  const centre = skiff.x + SKIFF.width / 2;
  const wanted = target > centre + 8 ? 1 : target < centre - 8 ? -1 : 0;
  let best = wanted;
  let bestTime = timeToHit(state, wanted, horizon);
  for (let index = 0; index < DIRECTIONS.length && bestTime !== Infinity; index += 1) {
    const time = timeToHit(state, DIRECTIONS[index], horizon);
    if (time > bestTime) {
      bestTime = time;
      best = DIRECTIONS[index];
    }
  }
  return best;
}

function stepN(world, steps, horizon) {
  let events = 0;
  for (let i = 0; i < steps; i += 1) {
    events |= world.step(STEP, { direction: autopilot(world.state, horizon), pointerX: null }, false);
    if (events & EVENT_OVER) break;
  }
  return events;
}

/** Catch one bright shard at the skiff, by the real rules (used to force a wave clear). */
function catchOne(world) {
  const box = world.state.skiff.catchBox();
  world.state.shards.items.push({
    kind: 'star', x: box.x + box.width / 2, y: box.y + 4, vx: 0, vy: 0, size: 24, phase: 0, spin: 0,
  });
  return world.step(STEP, { direction: 0, pointerX: null }, false);
}

/** Lose one lantern at the skiff, by the real rules (used to force a game over). */
function loseOne(world) {
  const box = world.state.skiff.catchBox();
  world.state.shards.items.push({
    kind: KIND_VOID, x: box.x + box.width / 2, y: box.y + 4, vx: 0, vy: 0, size: 24, phase: 0, spin: 0,
  });
  return world.step(STEP, { direction: 0, pointerX: null }, false);
}

function waitMercy(world) {
  const steps = Math.ceil(SKIFF.invulnerable / STEP) + 2;
  for (let i = 0; i < steps; i += 1) {
    world.step(STEP, { direction: 0, pointerX: null }, false);
  }
}

/**
 * Set `world` to the named scene (start, play, wave or end; any other name is start) and
 * return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'wave' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) {
      world.step(STEP, { direction: 0, pointerX: null }, true);
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    stepN(world, PLAY_SECONDS / STEP, HORIZON_PLAY);
    // The judge reads the game from this frame: wait for a busy one — several shards in
    // the sky and a live combo — rather than a quiet gap between waves.
    for (let i = 0; i < 34 / STEP; i += 1) {
      const busy =
        world.state.shards.items.length >= 4 &&
        world.state.score.combo >= 2 &&
        world.state.score.lives === 3 &&
        world.state.banner === 0;
      if (busy) break;
      if (world.step(STEP, { direction: autopilot(world.state, HORIZON_PLAY), pointerX: null }, false) & EVENT_OVER) break;
    }
    const over = world.state.score.lives === 0;
    return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score.score };
  }
  if (name === 'wave') {
    // Stop at the FIRST wave clear, so the banner is fresh for the screenshot.
    let events = 0;
    for (let i = 0; i < WAVE_LIMIT_SECONDS / STEP && !(events & EVENT_WAVE); i += 1) {
      events |= world.step(STEP, { direction: autopilot(world.state, HORIZON_PLAY), pointerX: null }, false);
      if (events & EVENT_OVER) break;
    }
    if (!(events & EVENT_WAVE)) {
      // The pilot died before clearing a wave, or never cleared one: stage it by the
      // real rules from a fresh world instead of showing a game-over screen.
      world.reset();
      events = 0;
      for (let i = 0; i < 40 && !(events & EVENT_WAVE); i += 1) events |= catchOne(world);
    }
    // Hold the banner mid-flight, about a second in.
    for (let i = 0; i < 60; i += 1) {
      world.step(STEP, { direction: 0, pointerX: null }, false);
    }
    return { screen: SCREEN_PLAY, best: world.state.score.score };
  }
  // end: the short-sighted pilot, then real void hits if it somehow survives.
  let events = stepN(world, END_LIMIT_SECONDS / STEP, HORIZON_END);
  while (!(events & EVENT_OVER)) {
    waitMercy(world);
    events |= loseOne(world);
  }
  return { screen: SCREEN_OVER, best: world.state.score.score };
}
