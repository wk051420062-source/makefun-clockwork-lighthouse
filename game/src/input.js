// Mouse and keyboard input: hover tracking, click routing (dialogue bar,
// inventory slots, hotspots, ground), and keyboard shortcuts.
import { FIELD, INVENTORY, DIALOGUE } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

export function createInput(canvas, toLogical) {
  let hover = { x: -1, y: -1 };
  let clicked = null; // { x, y } logical, consumed by the game loop
  let keys = new Set();
  let actions = 0;

  function posOf(event) {
    const p = toLogical(event.clientX, event.clientY);
    return p;
  }

  canvas.addEventListener('mousemove', (event) => {
    hover = posOf(event);
  });
  canvas.addEventListener('mouseleave', () => {
    hover = { x: -1, y: -1 };
  });
  canvas.addEventListener('click', (event) => {
    clicked = posOf(event);
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys.add(event.key);
    if (event.key === ' ' || event.key === 'Enter') actions |= ACTION_CONFIRM;
    if (event.key === 'Escape' || event.key === 'p' || event.key === 'P') actions |= ACTION_PAUSE;
  });
  window.addEventListener('keyup', (event) => keys.delete(event.key));

  function takeClick() {
    const c = clicked;
    clicked = null;
    return c;
  }
  function takeActions() {
    const a = actions;
    actions = 0;
    return a;
  }

  /** Which inventory slot (0..4) the point is over, or -1. */
  function inventorySlotAt(p) {
    const { x, y, slot, gap, slots } = INVENTORY;
    if (p.y < y || p.y > y + slot) return -1;
    for (let i = 0; i < slots; i++) {
      const sx = x + i * (slot + gap);
      if (p.x >= sx && p.x <= sx + slot) return i;
    }
    return -1;
  }

  function inDialogue(p) {
    const d = DIALOGUE;
    return p.x >= d.x && p.x <= d.x + d.w && p.y >= d.y && p.y <= d.y + d.h;
  }

  function inInventory(p) {
    const { x, y, slot, gap, slots } = INVENTORY;
    return p.x >= x - 14 && p.x <= x + slots * (slot + gap) && p.y >= y - 12 && p.y <= y + slot + 12;
  }

  return {
    hover: () => hover,
    takeClick,
    takeActions,
    keys: () => keys,
    inventorySlotAt,
    inDialogue,
    inInventory,
  };
}

export function hotspotAt(world, p) {
  let best = null;
  let bestD = Infinity;
  for (const hs of world.hotspots()) {
    const dx = p.x - hs.x;
    const dy = p.y - hs.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    const reach = Math.max(hs.r, 44);
    if (d <= reach && d < bestD) {
      best = hs;
      bestD = d;
    }
  }
  return best;
}

export function inField(p) {
  return p.x >= 0 && p.x <= FIELD.width && p.y >= 0 && p.y <= FIELD.height;
}
