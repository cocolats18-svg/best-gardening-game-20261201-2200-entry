// Verdant Acres — keyboard and mouse input. The canvas reports clicks in its own
// coordinates; this module turns keys into tool/seed selection and actions.
import { CROPS } from './config.js';
import { TOOL_BASKET, TOOL_CAN, TOOL_HOE } from './garden.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_END_DAY = 4;
export const ACTION_MUTE = 8;
export const ACTION_REFILL = 16;

export function createInput(canvas, garden) {
  const state = garden.state;
  let actions = 0;
  let click = null;

  function toLocal(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toLocal(event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
  });
  canvas.addEventListener('mousedown', (event) => {
    const p = toLocal(event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    state.mouse.down = true;
    click = p;
  });
  window.addEventListener('mouseup', () => {
    state.mouse.down = false;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    const crop = CROPS.find((c) => c.key === key);
    if (crop) {
      state.selected = { kind: 'seed', id: crop.id };
      return;
    }
    if (key === 'q') state.selected = { kind: 'tool', id: TOOL_HOE };
    else if (key === 'w') state.selected = { kind: 'tool', id: TOOL_CAN };
    else if (key === 'e') state.selected = { kind: 'tool', id: TOOL_BASKET };
    else if (key === 'r') actions |= ACTION_REFILL;
    else if (key === ' ') { actions |= ACTION_END_DAY; event.preventDefault(); }
    else if (key === 'p' || key === 'escape') actions |= ACTION_PAUSE;
    else if (key === 'm') actions |= ACTION_MUTE;
    else if (key === 'enter') actions |= ACTION_CONFIRM;
  });

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeClick() {
      const taken = click;
      click = null;
      return taken;
    },
  };
}
