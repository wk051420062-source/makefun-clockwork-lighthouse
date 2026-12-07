// The Clockwork Lighthouse — boot and the one loop.
// Screens: title, play, paused, win. ?seed=N fixes nothing random in this
// game (there is no randomness in play); ?shot=start|play|puzzle|end stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createWorld } from './world.js';
import { createRenderer, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { ACTION_CONFIRM, ACTION_PAUSE, createInput, hotspotAt, inField } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);
const audio = createAudio();

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const staged = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world, staged.screen, staged.t, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, (x, y) => renderer.toLogical(x, y));
  let screen = SCREEN_TITLE;
  let hoverId = null;
  let focusIndex = -1; // keyboard focus over hotspots
  let last = performance.now();
  let accumulator = 0;
  let thunderTimer = 9;

  function startGame() {
    world.reset();
    screen = SCREEN_PLAY;
    audio.unlock();
    audio.startRain();
    announce('Playing. Read Marlow’s note, then gather key, oil and flint.');
  }

  function handleClick() {
    const p = input.takeClick();
    if (!p || !inField(p)) return;
    audio.unlock();
    if (screen === SCREEN_TITLE) {
      audio.click();
      startGame();
      return;
    }
    if (screen === SCREEN_WIN) {
      audio.click();
      world.reset();
      screen = SCREEN_TITLE;
      return;
    }
    if (screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      return;
    }
    // Dialogue bar: advance the line.
    if (input.inDialogue(p)) {
      if (world.state.dialogue.length > 0) {
        world.state.dialogue.shift();
        audio.click();
      }
      return;
    }
    // Inventory: select / deselect an item.
    if (input.inInventory(p)) {
      const slot = input.inventorySlotAt(p);
      if (slot >= 0) {
        const itemId = world.state.inventory[slot];
        if (itemId) {
          world.state.selected = world.state.selected === itemId ? null : itemId;
          audio.click();
        }
      }
      return;
    }
    // Hotspot: walk there, then act.
    const hs = hotspotAt(world, p);
    if (hs) {
      audio.click();
      world.clickHotspot(hs);
      return;
    }
    // Bare ground: walk.
    if (p.y > 520 && p.y < 640) {
      world.clickGround(p.x);
    }
  }

  function handleKeys() {
    const actions = input.takeActions();
    const keys = input.keys();
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE) startGame();
      else if (screen === SCREEN_WIN) {
        world.reset();
        screen = SCREEN_TITLE;
      } else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
      else if (world.state.dialogue.length > 0) world.state.dialogue.shift();
      else if (focusIndex >= 0) {
        const hs = world.hotspots()[focusIndex];
        if (hs) world.clickHotspot(hs);
      }
    }
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) screen = SCREEN_PAUSED;
      else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
    }
    if (keys.has('m') || keys.has('M')) {
      audio.toggleMute();
      keys.delete('m');
      keys.delete('M');
    }
    if (screen === SCREEN_PLAY) {
      if (keys.has('Tab')) {
        keys.delete('Tab');
        const list = world.hotspots();
        if (list.length > 0) {
          focusIndex = (focusIndex + 1) % list.length;
          hoverId = list[focusIndex].id;
        }
      }
      if (keys.has('ArrowLeft') || keys.has('a')) world.clickGround(world.state.wren.x - 120);
      if (keys.has('ArrowRight') || keys.has('d')) world.clickGround(world.state.wren.x + 120);
    }
  }

  function updateHover() {
    const p = input.hover();
    if (!inField(p)) {
      hoverId = focusIndex >= 0 ? world.hotspots()[focusIndex]?.id ?? null : null;
      return;
    }
    const hs = hotspotAt(world, p);
    hoverId = hs ? hs.id : null;
    if (hs) focusIndex = world.hotspots().indexOf(hs);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleKeys();
    handleClick();
    updateHover();
    if (screen === SCREEN_PLAY) {
      accumulator += dt;
      while (accumulator >= STEP) {
        world.step(STEP);
        accumulator -= STEP;
      }
      // Storm thunder, now and then, on the cliff and lamp scenes.
      if (world.state.scene === 'cliff' || world.state.scene === 'lamp') {
        thunderTimer -= dt;
        if (thunderTimer <= 0) {
          audio.thunder();
          thunderTimer = 14 + Math.random() * 10;
        }
      }
      if (world.state.won) {
        audio.success();
        screen = SCREEN_WIN;
        announce('The light is back! The Meridian is safe.');
      }
    }
    const t = now / 1000;
    renderer.draw(world, screen, t, hoverId);
  }

  announce('The Clockwork Lighthouse. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
