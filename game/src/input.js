// Keyboard and pointer input. Held keys give a steering direction; the pointer steers the
// skiff straight to its x in the same frame; one-shot presses (start or restart, pause, mute)
// are queued as bit flags and taken once by the loop, so a press between two frames is never
// lost and never counted twice.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const MUTE = new Set(['KeyM']);

export function createInput(target) {
  let left = false;
  let right = false;
  let actions = 0;
  /** Pointer x in canvas CSS pixels, or null when the pointer has not moved yet. */
  let pointerX = null;
  let pointerSeen = false;
  /** True while the pointer is the steering source; arrow keys take over until it moves again. */
  let pointerActive = false;

  function toCanvasX(event) {
    const rect = target.getBoundingClientRect();
    return ((event.clientX - rect.left) / rect.width) * target.width;
  }

  window.addEventListener('keydown', (event) => {
    if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else return;
    if (LEFT.has(event.code) || RIGHT.has(event.code)) pointerActive = false;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
  });
  // A key released while the tab is hidden never sends keyup: let go of everything on blur.
  window.addEventListener('blur', () => {
    left = false;
    right = false;
  });
  target.addEventListener('pointermove', (event) => {
    pointerX = toCanvasX(event);
    pointerSeen = true;
    pointerActive = true;
  });
  target.addEventListener('pointerdown', (event) => {
    pointerX = toCanvasX(event);
    pointerSeen = true;
    pointerActive = true;
    actions |= ACTION_CONFIRM;
  });

  return {
    /** -1 for left, 1 for right, 0 for neither or both. */
    direction() {
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    /** Pointer x in logical field pixels, or null when the keys are steering. */
    pointerX() {
      if (!pointerSeen || !pointerActive || pointerX === null) return null;
      return pointerX;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
