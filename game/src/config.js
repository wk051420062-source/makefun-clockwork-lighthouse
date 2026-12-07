// The Clockwork Lighthouse — tuning, palette and copy in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** Fixed simulation step, in seconds. */
export const STEP = 1 / 60;

export const WALK_SPEED = 260; // logical px per second

export const PALETTE = {
  ink: '#1c2436',
  text: '#f4ead2',
  muted: '#b8ac8d',
  gold: '#f2c94c',
  goldDim: '#a8842c',
  panel: '#232a3acc',
  panelSolid: '#232a3a',
  dialogueBg: '#1d2436e6',
  hotspot: '#ffd76a',
  accent: '#7fd4ff',
  danger: '#e5534b',
  ok: '#7ddc8a',
};

export const FONT = '"Georgia", "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Inventory slot geometry (logical). */
export const INVENTORY = { x: 340, y: 648, slot: 64, gap: 10, slots: 5 };

/** Dialogue bar geometry (logical): just under the top bar, so it never
 * covers the characters standing on the ground line. */
export const DIALOGUE = { x: 40, y: 52, w: 1200, h: 76 };

export const TITLE = 'The Clockwork Lighthouse';
export const SUBTITLE = 'A point-and-click adventure in four rooms';
