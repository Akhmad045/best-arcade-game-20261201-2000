// The lantern-skiff: a crescent hull that sails the ridge line. Keyboard steers it at a
// fixed speed; the pointer puts it straight under the cursor in the same step.
import { FIELD, SKIFF } from './config.js';

export function createSkiff() {
  const state = {
    x: (FIELD.width - SKIFF.width) / 2,
    y: FIELD.ridgeY - SKIFF.height - 8,
  };

  return {
    get x() {
      return state.x;
    },
    get y() {
      return state.y;
    },
    reset() {
      state.x = (FIELD.width - SKIFF.width) / 2;
    },
    /**
     * Move one step. `direction` is -1, 0 or 1 from the keys; `pointerX` (logical field
     * pixels, or null) wins outright, so the mouse answers in the same frame.
     */
    step(dt, direction, pointerX) {
      if (pointerX !== null && pointerX !== undefined) {
        state.x = pointerX - SKIFF.width / 2;
      } else if (direction !== 0) {
        state.x += direction * SKIFF.speed * dt;
      }
      if (state.x < 0) state.x = 0;
      if (state.x > FIELD.width - SKIFF.width) state.x = FIELD.width - SKIFF.width;
    },
    /** The net: the box above the hull that catches shards. */
    catchBox() {
      return {
        x: state.x,
        y: state.y - SKIFF.netReach,
        width: SKIFF.width,
        height: SKIFF.netReach + 6,
      };
    },
  };
}
