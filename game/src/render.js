// The Clockwork Lighthouse — everything painted on one canvas, in a fixed
// 1280x720 logical field scaled to the window. All art is drawn in code:
// layered gradients, shapes and light — no image files, no network.
import { FIELD, PALETTE, FONT, UI_FONT, INVENTORY, DIALOGUE, TITLE, SUBTITLE } from './config.js';
import { ITEMS } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_WIN = 'win';

// Deterministic pseudo-random from an integer seed (rain, stars, embers).
function rnd(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = 1;
}

function text(ctx, str, x, y, size, color, font = UI_FONT, align = 'left', weight = '') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, x, y, maxW, size, color, font = UI_FONT, lineH = 24) {
  ctx.fillStyle = color;
  ctx.font = `${size}px ${font}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const words = str.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineH;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
  return cy;
}

// ---- characters -----------------------------------------------------------
function drawWren(ctx, x, y, facing, walking, t) {
  const bob = walking ? Math.sin(t * 14) * 3 : Math.sin(t * 2) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  // cloak
  ctx.fillStyle = '#3a5a8c';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-20, -52, -8, -58);
  ctx.lineTo(8, -58);
  ctx.quadraticCurveTo(20, -52, 16, 0);
  ctx.closePath();
  ctx.fill();
  // cloak trim
  ctx.strokeStyle = '#f2c94c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, -4);
  ctx.quadraticCurveTo(0, 2, 16, -4);
  ctx.stroke();
  // hood + face
  ctx.fillStyle = '#2c456e';
  ctx.beginPath();
  ctx.arc(0, -62, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4c99a';
  ctx.beginPath();
  ctx.arc(facing * 4, -61, 8, 0, Math.PI * 2);
  ctx.fill();
  // eye
  ctx.fillStyle = '#1c2436';
  ctx.beginPath();
  ctx.arc(facing * 7, -62, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // lantern in hand
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(facing * 14 - 4, -34, 10, 14);
  glow(ctx, facing * 14 + 1, -27, 26, '#ffca5a', 0.55);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(facing * 14 - 2, -31, 6, 8);
  ctx.restore();
}

function drawMarlow(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  // armchair
  ctx.fillStyle = '#5a3a28';
  rr(ctx, -34, -58, 68, 58, 10);
  ctx.fill();
  ctx.fillStyle = '#6e4a34';
  rr(ctx, -30, -66, 60, 18, 8);
  ctx.fill();
  // body, shawl
  ctx.fillStyle = '#7a6a55';
  ctx.beginPath();
  ctx.arc(0, -52, 20, 0, Math.PI * 2);
  ctx.fill();
  // head + beard
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -76, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.moveTo(-12, -72);
  ctx.quadraticCurveTo(0, -52, 12, -72);
  ctx.quadraticCurveTo(0, -64, -12, -72);
  ctx.fill();
  // pipe smoke
  ctx.strokeStyle = 'rgba(220,220,220,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, -78);
  ctx.quadraticCurveTo(16 + Math.sin(t) * 3, -92, 12 + Math.sin(t * 1.3) * 5, -104);
  ctx.stroke();
  ctx.restore();
}

function drawGull(ctx, x, y, t, fed) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2) * 2);
  ctx.fillStyle = fed ? '#c9c9c9' : '#8a8f98';
  // body
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 11, -0.2, 0, Math.PI * 2);
  ctx.fill();
  // head + beak
  ctx.beginPath();
  ctx.arc(14, -8, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(20, -9);
  ctx.lineTo(28, -6);
  ctx.lineTo(20, -4);
  ctx.closePath();
  ctx.fill();
  // eye
  ctx.fillStyle = '#1c2436';
  ctx.beginPath();
  ctx.arc(16, -9, 1.5, 0, Math.PI * 2);
  ctx.fill();
  // wing
  ctx.fillStyle = '#6e7278';
  ctx.beginPath();
  ctx.ellipse(-2, -2, 12, 6, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- scenes ---------------------------------------------------------------
function paintSky(ctx, t, storm) {
  const g = ctx.createLinearGradient(0, 0, 0, 480);
  if (storm) {
    g.addColorStop(0, '#0d1526');
    g.addColorStop(0.6, '#1b2a44');
    g.addColorStop(1, '#2c3a52');
  } else {
    g.addColorStop(0, '#2a3a5e');
    g.addColorStop(0.6, '#4a5a86');
    g.addColorStop(1, '#7a6a72');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, 480);
  // stars (calm) / racing clouds (storm)
  if (storm) {
    ctx.fillStyle = 'rgba(10,14,24,0.55)';
    for (let i = 0; i < 10; i++) {
      const cx = ((rnd(i) * 1400 + t * (20 + i * 3)) % 1500) - 100;
      const cy = 40 + rnd(i + 50) * 220;
      ellipse(ctx, cx, cy, 90 + rnd(i + 9) * 70, 22 + rnd(i + 20) * 14);
    }
    // lightning flash, slow and rare
    const flash = Math.max(0, Math.sin(t * 0.7)) ** 24;
    if (flash > 0.05) {
      ctx.fillStyle = `rgba(210,225,255,${flash * 0.35})`;
      ctx.fillRect(0, 0, FIELD.width, 480);
    }
  } else {
    ctx.fillStyle = '#f4ead2';
    for (let i = 0; i < 40; i++) {
      ctx.globalAlpha = 0.4 + rnd(i) * 0.6;
      ctx.fillRect(rnd(i) * FIELD.width, rnd(i + 100) * 200, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
}

function paintSea(ctx, t, lit) {
  const g = ctx.createLinearGradient(0, 420, 0, 640);
  g.addColorStop(0, lit ? '#274b63' : '#14253a');
  g.addColorStop(1, '#0a1424');
  ctx.fillStyle = g;
  ctx.fillRect(0, 420, FIELD.width, 220);
  ctx.strokeStyle = 'rgba(180,210,240,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const y = 440 + i * 24;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 32) {
      const yy = y + Math.sin(x * 0.02 + t * 2 + i) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // the Meridian, a small ship with a light
  const sx = 180 + Math.sin(t * 0.5) * 12;
  const sy = 500 + Math.sin(t * 0.9) * 3;
  ctx.fillStyle = '#0c0f16';
  ctx.beginPath();
  ctx.moveTo(sx - 42, sy);
  ctx.lineTo(sx + 42, sy);
  ctx.lineTo(sx + 30, sy + 14);
  ctx.lineTo(sx - 30, sy + 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(sx - 6, sy - 34, 4, 34);
  ctx.fillRect(sx + 2, sy - 26, 4, 26);
  glow(ctx, sx, sy - 40, lit ? 26 : 12, lit ? '#ffe9a8' : '#ffca5a', lit ? 0.9 : 0.4);
  ctx.fillStyle = lit ? '#ffe9a8' : '#f2c94c';
  ctx.beginPath();
  ctx.arc(sx, sy - 40, 4, 0, Math.PI * 2);
  ctx.fill();
}

function paintRain(ctx, t) {
  ctx.strokeStyle = 'rgba(174,194,224,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = (rnd(i) * 1400 + t * 320) % 1400 - 60;
    const y = (rnd(i + 200) * 800 + t * 640) % 760;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 8, y + 22);
  }
  ctx.stroke();
}

function paintCottage(ctx, state, t) {
  // walls, floor
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  g.addColorStop(0, '#3a2f26');
  g.addColorStop(0.7, '#4a3a2c');
  g.addColorStop(1, '#2c2118');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // timber beams
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, 120, FIELD.width, 14);
  ctx.fillRect(420, 0, 14, 600);
  ctx.fillRect(880, 0, 14, 600);
  // window: storm outside
  ctx.fillStyle = '#0d1526';
  rr(ctx, 960, 150, 190, 150, 8);
  ctx.fill();
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(174,194,224,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const x = 980 + rnd(i) * 150;
    const y = ((rnd(i + 40) * 150 + t * 300) % 150) + 150;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 12);
  }
  ctx.stroke();
  // fireplace + fire
  ctx.fillStyle = '#5a4a3a';
  rr(ctx, 560, 380, 160, 220, 6);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  rr(ctx, 590, 460, 100, 120, 4);
  ctx.fill();
  glow(ctx, 640, 520, 130, '#ff9a3c', 0.5 + Math.sin(t * 6) * 0.08);
  ctx.fillStyle = '#ff7a2a';
  ctx.beginPath();
  ctx.moveTo(610, 560);
  ctx.quadraticCurveTo(625, 500 + Math.sin(t * 9) * 8, 640, 480);
  ctx.quadraticCurveTo(655, 505, 670, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.moveTo(625, 560);
  ctx.quadraticCurveTo(635, 520, 640, 505);
  ctx.quadraticCurveTo(648, 525, 655, 560);
  ctx.closePath();
  ctx.fill();
  // workbench + drawer
  ctx.fillStyle = '#6e4a34';
  ctx.fillRect(480, 470, 180, 18);
  ctx.fillRect(492, 488, 12, 112);
  ctx.fillRect(636, 488, 12, 112);
  ctx.fillStyle = '#4a3222';
  rr(ctx, 520, 500, 90, 40, 4);
  ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath();
  ctx.arc(565, 520, 5, 0, Math.PI * 2);
  ctx.fill();
  // shelf + oil can
  ctx.fillStyle = '#6e4a34';
  ctx.fillRect(1020, 300, 140, 12);
  if (!state.flags.oilTaken) {
    ctx.fillStyle = '#3f6ea8';
    rr(ctx, 1062, 252, 44, 48, 6);
    ctx.fill();
    ctx.fillStyle = '#2c4f78';
    ctx.fillRect(1080, 238, 8, 16);
  }
  // table + bread
  ctx.fillStyle = '#6e4a34';
  ctx.fillRect(760, 440, 180, 14);
  ctx.fillRect(772, 454, 12, 146);
  ctx.fillRect(916, 454, 12, 146);
  if (!state.flags.breadTaken) {
    ctx.fillStyle = '#c98d4b';
    ellipse(ctx, 836, 432, 30, 14);
    ctx.fillStyle = '#a86f33';
    ellipse(ctx, 836, 428, 22, 9);
  }
  // key hook
  ctx.fillStyle = '#241a12';
  ctx.fillRect(190, 260, 6, 30);
  if (!state.flags.keyTaken) {
    ctx.strokeStyle = '#f2c94c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(196, 306, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(196, 316);
    ctx.lineTo(196, 336);
    ctx.moveTo(196, 328);
    ctx.lineTo(188, 336);
    ctx.moveTo(196, 328);
    ctx.lineTo(204, 336);
    ctx.stroke();
  }
  // note above the fire
  ctx.fillStyle = '#f4ead2';
  rr(ctx, 400, 226, 44, 56, 3);
  ctx.fill();
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(408, 240 + i * 10);
    ctx.lineTo(436, 240 + i * 10);
    ctx.stroke();
  }
  // door
  ctx.fillStyle = '#4a3222';
  rr(ctx, 1170, 330, 90, 270, 6);
  ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath();
  ctx.arc(1186, 470, 5, 0, Math.PI * 2);
  ctx.fill();
  // floor
  ctx.fillStyle = '#33261a';
  ctx.fillRect(0, 600, FIELD.width, 120);
  ctx.fillStyle = '#2a1f14';
  for (let i = 0; i < 12; i++) ctx.fillRect(i * 110, 600, 3, 120);
  drawMarlow(ctx, 330, 600, t);
  drawWren(ctx, state.wren.x, state.wren.y, state.wren.facing, state.wren.walking, t);
}

function paintCliff(ctx, state, t) {
  paintSky(ctx, t, true);
  paintSea(ctx, t, state.flags.lampLit);
  // far cliffs
  ctx.fillStyle = '#1a2436';
  ctx.beginPath();
  ctx.moveTo(0, 480);
  ctx.lineTo(180, 380);
  ctx.lineTo(360, 470);
  ctx.lineTo(520, 400);
  ctx.lineTo(700, 480);
  ctx.lineTo(700, 640);
  ctx.lineTo(0, 640);
  ctx.closePath();
  ctx.fill();
  // lighthouse tower
  const lx = 1010;
  ctx.fillStyle = '#d8d2c4';
  ctx.beginPath();
  ctx.moveTo(lx - 52, 606);
  ctx.lineTo(lx - 34, 220);
  ctx.lineTo(lx + 34, 220);
  ctx.lineTo(lx + 52, 606);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a33a2e';
  ctx.fillRect(lx - 48, 480, 96, 26);
  ctx.fillRect(lx - 40, 350, 80, 26);
  ctx.fillStyle = '#1c2436';
  ctx.fillRect(lx - 40, 180, 80, 42);
  if (state.flags.lampLit) {
    glow(ctx, lx, 200, 90, '#ffe9a8', 0.9);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(lx - 30, 186, 60, 30);
    // beam sweeping the sea
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(lx, 200);
    ctx.lineTo(0, 420 + Math.sin(t * 0.6) * 60);
    ctx.lineTo(0, 520 + Math.sin(t * 0.6) * 60);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#3a3f4a';
    ctx.fillRect(lx - 30, 186, 60, 30);
  }
  ctx.fillStyle = '#1c2436';
  ctx.beginPath();
  ctx.moveTo(lx - 46, 180);
  ctx.lineTo(lx, 150);
  ctx.lineTo(lx + 46, 180);
  ctx.closePath();
  ctx.fill();
  // door at tower base
  ctx.fillStyle = '#3a2a1a';
  rr(ctx, lx - 24, 500, 48, 106, 8);
  ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath();
  ctx.arc(lx + 14, 556, 4, 0, Math.PI * 2);
  ctx.fill();
  // cliff ground
  ctx.fillStyle = '#2c3648';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(300, 520, 640, 570);
  ctx.quadraticCurveTo(1000, 610, 1280, 560);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#232c3c';
  for (let i = 0; i < 14; i++) {
    const gx = rnd(i + 7) * FIELD.width;
    ellipse(ctx, gx, 640 + rnd(i + 30) * 60, 20 + rnd(i) * 26, 8 + rnd(i + 5) * 8);
  }
  // broken lantern
  ctx.strokeStyle = '#5a6a7a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(300, 520, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(300, 536);
  ctx.lineTo(300, 566);
  ctx.stroke();
  // sign
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(756, 300, 8, 120);
  ctx.fillStyle = '#d8c9a8';
  rr(ctx, 716, 260, 90, 46, 4);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.font = 'bold 11px ' + UI_FONT;
  ctx.textAlign = 'center';
  ctx.fillText('LIGHTHOUSE', 761, 278);
  ctx.fillText('200 STEPS', 761, 294);
  // gull on a rock + nest
  ctx.fillStyle = '#3a4456';
  ellipse(ctx, 520, 300, 60, 22);
  if (!state.flags.gearTaken) {
    ctx.fillStyle = '#8a6a3a';
    ellipse(ctx, 556, 282, 22, 8);
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath();
    ctx.arc(560, 276, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  drawGull(ctx, 520, 262, t, state.flags.gullFed);
  paintRain(ctx, t);
  drawWren(ctx, state.wren.x, state.wren.y, state.wren.facing, state.wren.walking, t);
}

function paintEngine(ctx, state, t) {
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  g.addColorStop(0, '#232a38');
  g.addColorStop(1, '#141a26');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // pipes
  ctx.strokeStyle = '#3a4456';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(0, 120);
  ctx.lineTo(1280, 120);
  ctx.moveTo(200, 120);
  ctx.lineTo(200, 300);
  ctx.moveTo(900, 120);
  ctx.lineTo(900, 260);
  ctx.stroke();
  ctx.strokeStyle = '#4a5568';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 112);
  ctx.lineTo(1280, 112);
  ctx.stroke();
  // gauges
  for (let i = 0; i < 3; i++) {
    const gx = 460 + i * 100;
    ctx.fillStyle = '#d8c9a8';
    ctx.beginPath();
    ctx.arc(gx, 210, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 3;
    ctx.stroke();
    const needle = state.flags.furnaceLit ? -0.6 + i * 0.3 : -2.2;
    ctx.beginPath();
    ctx.moveTo(gx, 210);
    ctx.lineTo(gx + Math.cos(needle) * 18, 210 + Math.sin(needle) * 18);
    ctx.stroke();
  }
  // furnace
  ctx.fillStyle = '#2c2f36';
  rr(ctx, 220, 330, 170, 276, 12);
  ctx.fill();
  ctx.fillStyle = '#1a1d22';
  rr(ctx, 250, 420, 110, 130, 8);
  ctx.fill();
  if (state.flags.furnaceLit) {
    glow(ctx, 305, 490, 120, '#ff8a2a', 0.55 + Math.sin(t * 7) * 0.08);
    ctx.fillStyle = '#ff7a2a';
    ctx.beginPath();
    ctx.moveTo(265, 545);
    ctx.quadraticCurveTo(280, 470 + Math.sin(t * 8) * 10, 305, 450);
    ctx.quadraticCurveTo(330, 480, 345, 545);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.moveTo(285, 545);
    ctx.quadraticCurveTo(295, 500, 305, 490);
    ctx.quadraticCurveTo(315, 505, 325, 545);
    ctx.closePath();
    ctx.fill();
    // smoke
    ctx.fillStyle = 'rgba(200,200,200,0.25)';
    for (let i = 0; i < 5; i++) {
      const sy = 330 - ((t * 30 + i * 24) % 120);
      ellipse(ctx, 305 + Math.sin(t + i) * 10, sy, 12 + i * 2, 8);
    }
  } else {
    ctx.fillStyle = '#0d0f12';
    rr(ctx, 265, 440, 80, 100, 6);
    ctx.fill();
  }
  ctx.fillStyle = '#f2c94c';
  ctx.font = 'bold 13px ' + UI_FONT;
  ctx.textAlign = 'center';
  ctx.fillText('FURNACE', 305, 360);
  // gearbox
  ctx.fillStyle = '#2c2f36';
  rr(ctx, 590, 340, 150, 220, 10);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(665, 440, 42, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + (state.flags.gearInstalled ? t * 0.8 : 0);
    ctx.beginPath();
    ctx.moveTo(665 + Math.cos(a) * 42, 440 + Math.sin(a) * 42);
    ctx.lineTo(665 + Math.cos(a) * 54, 440 + Math.sin(a) * 54);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(665, 440, 14, 0, Math.PI * 2);
  ctx.stroke();
  if (!state.flags.gearInstalled) {
    ctx.strokeStyle = '#e5534b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(640, 415);
    ctx.lineTo(690, 465);
    ctx.moveTo(690, 415);
    ctx.lineTo(640, 465);
    ctx.stroke();
  }
  ctx.fillStyle = '#f2c94c';
  ctx.font = 'bold 13px ' + UI_FONT;
  ctx.fillText('GEARBOX', 665, 380);
  // crank
  ctx.strokeStyle = '#8a93a3';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(940, 380, 46, 0, Math.PI * 2);
  ctx.stroke();
  const crankA = state.flags.crankTurned ? t * 1.2 : -0.6;
  ctx.beginPath();
  ctx.moveTo(940, 380);
  ctx.lineTo(940 + Math.cos(crankA) * 46, 380 + Math.sin(crankA) * 46);
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(940 + Math.cos(crankA) * 46, 380 + Math.sin(crankA) * 46, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.font = 'bold 13px ' + UI_FONT;
  ctx.fillText('CRANK', 940, 470);
  // stairs (right) + door (left)
  ctx.fillStyle = '#3a2a1a';
  for (let i = 0; i < 6; i++) ctx.fillRect(1130 + i * 6, 560 - i * 10, 120 - i * 6, 8);
  ctx.fillStyle = '#4a3222';
  rr(ctx, 40, 420, 80, 186, 6);
  ctx.fill();
  // floor
  ctx.fillStyle = '#1c222e';
  ctx.fillRect(0, 606, FIELD.width, 114);
  ctx.fillStyle = '#2a3140';
  for (let i = 0; i < 10; i++) ctx.fillRect(i * 140, 606, 4, 114);
  drawWren(ctx, state.wren.x, state.wren.y, state.wren.facing, state.wren.walking, t);
}

function paintLamp(ctx, state, t) {
  paintSky(ctx, t, true);
  paintSea(ctx, t, state.flags.lampLit);
  // lamp room: round room, big windows
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  g.addColorStop(0, '#1a2233');
  g.addColorStop(1, '#2c3648');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // windows
  for (const wx of [120, 420, 860, 1100]) {
    ctx.fillStyle = state.flags.lampLit ? '#274b63' : '#0d1526';
    rr(ctx, wx, 90, 110, 220, 10);
    ctx.fill();
    ctx.strokeStyle = '#3a4456';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wx + 55, 90);
    ctx.lineTo(wx + 55, 310);
    ctx.moveTo(wx, 200);
    ctx.lineTo(wx + 110, 200);
    ctx.stroke();
  }
  // the great lamp: pedestal + lens + flame
  ctx.fillStyle = '#3a3f4a';
  rr(ctx, 580, 520, 120, 86, 8);
  ctx.fill();
  ctx.fillStyle = '#2c2f36';
  rr(ctx, 600, 460, 80, 60, 6);
  ctx.fill();
  if (state.flags.lampLit) {
    glow(ctx, 640, 360, 220, '#ffe9a8', 0.85);
    // beams through the windows
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(640, 360);
    ctx.lineTo(120, 120);
    ctx.lineTo(120, 300);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(640, 360);
    ctx.lineTo(1160, 140);
    ctx.lineTo(1160, 320);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Fresnel lens rings
  ctx.strokeStyle = state.flags.lampLit ? '#ffe9a8' : '#5a6a7a';
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(640, 360, 46 + i * 16, 0, Math.PI * 2);
    ctx.stroke();
  }
  // flame
  if (state.flags.lampLit) {
    ctx.fillStyle = '#ffdf7a';
    ctx.beginPath();
    ctx.moveTo(622, 392);
    ctx.quadraticCurveTo(628, 330 + Math.sin(t * 8) * 8, 640, 312);
    ctx.quadraticCurveTo(652, 335, 658, 392);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff6c9';
    ctx.beginPath();
    ctx.arc(640, 372, 12, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#3a3f4a';
    ctx.beginPath();
    ctx.arc(640, 372, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  // floor
  ctx.fillStyle = '#232a38';
  ctx.fillRect(0, 606, FIELD.width, 114);
  ctx.fillStyle = '#f2c94c';
  ctx.font = 'bold 13px ' + UI_FONT;
  ctx.textAlign = 'center';
  ctx.fillText('THE GREAT LAMP', 640, 548);
  drawWren(ctx, state.wren.x, state.wren.y, state.wren.facing, state.wren.walking, t);
}

// ---- UI -------------------------------------------------------------------
function drawHotspots(ctx, world, t, hoverId) {
  for (const hs of world.hotspots()) {
    const pulse = 1 + Math.sin(t * 3 + hs.x) * 0.12;
    const isHover = hoverId === hs.id;
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = isHover ? '#ffffff' : PALETTE.hotspot;
    ctx.lineWidth = isHover ? 3.5 : 2.5;
    ctx.beginPath();
    ctx.arc(hs.x, hs.y, hs.r * 0.32 * pulse + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = isHover ? '#ffffff' : PALETTE.hotspot;
    ctx.beginPath();
    ctx.arc(hs.x, hs.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (isHover) {
      ctx.font = `600 15px ${UI_FONT}`;
      const w = ctx.measureText(hs.label).width + 20;
      const bx = Math.max(8, Math.min(FIELD.width - w - 8, hs.x - w / 2));
      const by = hs.y - hs.r * 0.5 - 34;
      ctx.fillStyle = 'rgba(20,26,40,0.92)';
      rr(ctx, bx, by, w, 26, 6);
      ctx.fill();
      text(ctx, hs.label, bx + 10, by + 18, 15, '#f4ead2', UI_FONT, 'left', '600');
    }
  }
}

function drawItemIcon(ctx, itemId, x, y, size) {
  const s = size;
  ctx.save();
  ctx.translate(x, y);
  switch (itemId) {
    case 'key':
      ctx.strokeStyle = '#f2c94c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -6, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(0, 16);
      ctx.moveTo(0, 10);
      ctx.lineTo(-6, 16);
      ctx.moveTo(0, 10);
      ctx.lineTo(6, 16);
      ctx.stroke();
      break;
    case 'oil':
      ctx.fillStyle = '#3f6ea8';
      rr(ctx, -11, -12, 22, 26, 4);
      ctx.fill();
      ctx.fillStyle = '#2c4f78';
      ctx.fillRect(-2, -18, 5, 8);
      ctx.fillStyle = '#f2c94c';
      ctx.fillRect(-7, -4, 6, 10);
      break;
    case 'flint':
      ctx.fillStyle = '#8a8f98';
      ctx.beginPath();
      ctx.moveTo(-12, 8);
      ctx.lineTo(-2, -14);
      ctx.lineTo(12, 10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f2c94c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(8, 10, 7, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'bread':
      ctx.fillStyle = '#c98d4b';
      ellipse(ctx, 0, 2, 15, 8);
      ctx.fillStyle = '#a86f33';
      ellipse(ctx, 0, -1, 11, 5);
      break;
    case 'gear':
      ctx.strokeStyle = '#f2c94c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 11, Math.sin(a) * 11);
        ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.stroke();
      break;
    default:
      break;
  }
  ctx.restore();
}

function drawInventory(ctx, world) {
  const { x, y, slot, gap, slots } = INVENTORY;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, x - 14, y - 8, slots * (slot + gap) + 4, slot + 16, 10);
  ctx.fill();
  text(ctx, 'PACK', x - 14, y - 20, 12, PALETTE.muted, UI_FONT, 'left', '600');
  for (let i = 0; i < slots; i++) {
    const sx = x + i * (slot + gap);
    const itemId = world.state.inventory[i];
    const selected = itemId && world.state.selected === itemId;
    ctx.fillStyle = selected ? '#3a4a68' : '#1a2030';
    rr(ctx, sx, y, slot, slot, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : '#3a4456';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, sx, y, slot, slot, 8);
    ctx.stroke();
    if (itemId) {
      drawItemIcon(ctx, itemId, sx + slot / 2, y + slot / 2 + 2, slot);
      ctx.font = `600 11px ${UI_FONT}`;
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[itemId].name, sx + slot / 2, y + slot + 18);
    }
  }
}

function drawDialogue(ctx, world) {
  const d = world.state.dialogue[0];
  const { x, y, w, h } = DIALOGUE;
  ctx.fillStyle = PALETTE.dialogueBg;
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#3a4456';
  ctx.lineWidth = 1.5;
  rr(ctx, x, y, w, h, 10);
  ctx.stroke();
  if (d) {
    text(ctx, d.speaker, x + 18, y + 24, 14, PALETTE.gold, UI_FONT, 'left', '700');
    wrapText(ctx, d.text, x + 18, y + 50, w - 36, 17, PALETTE.text, UI_FONT, 22);
    text(ctx, 'click to continue ▸', x + w - 16, y + h - 10, 12, PALETTE.muted, UI_FONT, 'right');
  } else {
    text(ctx, 'Wren', x + 18, y + 24, 14, PALETTE.gold, UI_FONT, 'left', '700');
    text(ctx, world.objective(), x + 18, y + 50, 17, PALETTE.text, UI_FONT);
  }
}

function drawTopBar(ctx, world) {
  ctx.fillStyle = 'rgba(16,20,32,0.85)';
  ctx.fillRect(0, 0, FIELD.width, 44);
  text(ctx, `${TITLE}  ·  ${world.SCENES[world.state.scene].name}`, 20, 29, 17, PALETTE.text, UI_FONT, 'left', '600');
  const right = world.state.won
    ? 'The light is back!'
    : `Objective: ${world.objective()}`;
  text(ctx, right, FIELD.width - 20, 29, 14, world.state.won ? PALETTE.ok : PALETTE.muted, UI_FONT, 'right');
}

// ---- screens ---------------------------------------------------------------
function drawTitle(ctx, t) {
  paintSky(ctx, t, true);
  paintSea(ctx, t, false);
  // lighthouse silhouette
  ctx.fillStyle = '#0c1220';
  ctx.beginPath();
  ctx.moveTo(980, 606);
  ctx.lineTo(1010, 240);
  ctx.lineTo(1060, 240);
  ctx.lineTo(1090, 606);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0c1220';
  ctx.fillRect(0, 606, FIELD.width, 114);
  paintRain(ctx, t);
  // title card
  ctx.fillStyle = 'rgba(12,16,28,0.72)';
  rr(ctx, 240, 170, 800, 300, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  rr(ctx, 240, 170, 800, 300, 16);
  ctx.stroke();
  text(ctx, TITLE, 640, 268, 52, PALETTE.gold, FONT, 'center', '700');
  text(ctx, SUBTITLE, 640, 310, 20, PALETTE.text, UI_FONT, 'center');
  text(ctx, 'The lamp is dark. The storm is coming. The Meridian is out there.', 640, 348, 16, PALETTE.muted, UI_FONT, 'center');
  const pulse = 0.7 + Math.sin(t * 3) * 0.3;
  ctx.globalAlpha = pulse;
  text(ctx, '— Click to begin —', 640, 420, 22, PALETTE.text, UI_FONT, 'center', '600');
  ctx.globalAlpha = 1;
  text(ctx, 'Point and click to walk, examine and use things · Click an item, then a hotspot, to use it · M mutes sound', 640, 452, 13, PALETTE.muted, UI_FONT, 'center');
}

function drawWin(ctx, world, t) {
  // Keep the lamp room behind, beam sweeping: the card sits high so the
  // lamp itself stays visible below it.
  paintLamp(ctx, world.state, t);
  ctx.fillStyle = 'rgba(12,16,28,0.78)';
  rr(ctx, 290, 56, 700, 236, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  rr(ctx, 290, 56, 700, 236, 16);
  ctx.stroke();
  text(ctx, 'THE LIGHT IS BACK!', 640, 140, 40, PALETTE.gold, FONT, 'center', '700');
  text(ctx, 'The beam sweeps the storm — and out at sea, the Meridian', 640, 182, 18, PALETTE.text, UI_FONT, 'center');
  text(ctx, 'turns away from the rocks, safe. Marlow would be proud.', 640, 208, 18, PALETTE.text, UI_FONT, 'center');
  const secs = world.state.wonAt && world.state.startedAt
    ? Math.round((world.state.wonAt - world.state.startedAt) / 1000)
    : 0;
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  text(ctx, `Finished in ${clock} · ${world.state.moves} actions · all four rooms explored`, 640, 244, 15, PALETTE.muted, UI_FONT, 'center');
  const pulse = 0.7 + Math.sin(t * 3) * 0.3;
  ctx.globalAlpha = pulse;
  text(ctx, '— Click to play again —', 640, 278, 18, PALETTE.text, UI_FONT, 'center', '600');
  ctx.globalAlpha = 1;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    offsetX = (canvas.width - FIELD.width * scale) / 2;
    offsetY = (canvas.height - FIELD.height * scale) / 2;
  }

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = (clientX - rect.left) * dpr;
    const py = (clientY - rect.top) * dpr;
    return { x: (px - offsetX) / scale, y: (py - offsetY) / scale };
  }

  function draw(world, screen, t, hoverId) {
    resize();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0c0f16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    if (screen === SCREEN_TITLE) {
      drawTitle(ctx, t);
      return;
    }
    if (screen === SCREEN_WIN) {
      drawWin(ctx, world, t);
      return;
    }
    const scene = world.state.scene;
    if (scene === 'cottage') paintCottage(ctx, world.state, t);
    else if (scene === 'cliff') paintCliff(ctx, world.state, t);
    else if (scene === 'engine') paintEngine(ctx, world.state, t);
    else paintLamp(ctx, world.state, t);
    drawHotspots(ctx, world, t, hoverId);
    drawTopBar(ctx, world);
    drawDialogue(ctx, world);
    drawInventory(ctx, world);
    if (screen === SCREEN_PAUSED) {
      ctx.fillStyle = 'rgba(12,16,28,0.6)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      text(ctx, 'PAUSED', 640, 330, 44, PALETTE.text, FONT, 'center', '700');
      text(ctx, 'Press Esc or click to continue', 640, 372, 17, PALETTE.muted, UI_FONT, 'center');
    }
  }

  return { draw, resize, toLogical };
}
