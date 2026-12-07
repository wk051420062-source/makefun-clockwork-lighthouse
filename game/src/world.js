// The Clockwork Lighthouse — rules and state, no drawing and no browser in it.
// Four scenes, one inventory, one puzzle chain: restore the lighthouse lamp before
// the ship Meridian runs aground in the storm.
//
// Chain: cottage (take Key, Oil Can, Flint, Bread; read the note) -> cliff
// (unlock the door with the Key; feed the gull Bread to get the Brass Gear) ->
// engine room (Oil + Flint in the furnace; Gear in the gearbox; turn the Crank) ->
// lamp room (Oil + Flint in the lamp -> the light returns -> win).
// The Oil Can and Flint are reusable, so no dead ends: every puzzle can be
// retried, and every hotspot answers with a line when the wrong thing is used.

import { WALK_SPEED } from './config.js';

export const ITEM_KEY = 'key';
export const ITEM_OIL = 'oil';
export const ITEM_FLINT = 'flint';
export const ITEM_BREAD = 'bread';
export const ITEM_GEAR = 'gear';

export const ITEMS = {
  [ITEM_KEY]: { id: ITEM_KEY, name: 'Brass Key', blurb: 'Heavy, warm from the fire. It fits the lighthouse door.' },
  [ITEM_OIL]: { id: ITEM_OIL, name: 'Oil Can', blurb: 'Lamp oil, sloshing. Plenty left for a furnace and a lamp.' },
  [ITEM_FLINT]: { id: ITEM_FLINT, name: 'Flint Striker', blurb: 'A flint and steel striker. One good spark is all it takes.' },
  [ITEM_BREAD]: { id: ITEM_BREAD, name: 'Crusty Bread', blurb: 'Still warm. Marlow baked it this morning.' },
  [ITEM_GEAR]: { id: ITEM_GEAR, name: 'Brass Gear', blurb: 'A toothed brass gear, bright where the gull polished it.' },
};

// Where Wren stands on the ground of each scene (logical x), and the ground line.
export const SCENES = {
  cottage: { name: "Keeper's Cottage", groundY: 600, startX: 760 },
  cliff: { name: 'Storm Cliff Path', groundY: 606, startX: 220 },
  engine: { name: 'Engine Room', groundY: 606, startX: 240 },
  lamp: { name: 'Lamp Room', groundY: 606, startX: 640 },
};

// A hotspot: { id, label, x, y, r, approach, look, use(itemId) -> line, take }
// `use` returns { line, took?, gave?, scene?, win? } or null when it only examines.
function hotspot(id, label, x, y, r, approach, look, use) {
  return { id, label, x, y, r, approach, look, use: use || null };
}

export function createWorld() {
  const state = {
    scene: 'cottage',
    wren: { x: 640, y: 600, facing: 1, walking: false, targetX: null },
    inventory: [], // item ids, in pickup order
    selected: null, // selected inventory item id, or null
    flags: {
      keyTaken: false, oilTaken: false, flintTaken: false, breadTaken: false,
      noteRead: false, doorUnlocked: false, gullFed: false, gearTaken: false,
      furnaceOiled: false, furnaceLit: false, gearInstalled: false,
      crankTurned: false, lampOiled: false, lampLit: false,
    },
    dialogue: [], // { speaker, text } queue; current is dialogue[0]
    log: [], // recent lines, for the objective line
    moves: 0, // hotspot actions taken
    startedAt: null, // ms, set on first action
    won: false,
    wonAt: null,
    pending: null, // { kind: 'hotspot'|'walk', id?, x? } — Wren walks, then acts
    examine: null, // last examined hotspot id, for the hint line
  };

  function say(speaker, text) {
    state.dialogue.push({ speaker, text });
  }
  function sayOnce(speaker, text) {
    if (!state.log.includes(text)) {
      state.log.push(text);
      say(speaker, text);
    }
  }
  function give(itemId) {
    if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
  }
  function has(itemId) {
    return state.inventory.includes(itemId);
  }
  function remove(itemId) {
    state.inventory = state.inventory.filter((id) => id !== itemId);
    if (state.selected === itemId) state.selected = null;
  }
  function flag(name) {
    return state.flags[name];
  }
  function setFlag(name, value = true) {
    state.flags[name] = value;
  }

  // ---- hotspot actions, per scene ---------------------------------------
  const ACTIONS = {
    cottage: {
      key() {
        if (flag('keyTaken')) return { line: 'The hook is empty. The key is in my pocket.' };
        setFlag('keyTaken');
        give(ITEM_KEY);
        return { line: 'The brass key to the lighthouse door. Heavy, warm from the fire.', took: ITEM_KEY };
      },
      oil() {
        if (flag('oilTaken')) return { line: 'The shelf holds only dust now.' };
        setFlag('oilTaken');
        give(ITEM_OIL);
        return { line: 'Lamp oil. The can is heavy — plenty for a furnace and a lamp.', took: ITEM_OIL };
      },
      flint() {
        if (flag('flintTaken')) return { line: 'The drawer is empty now.' };
        setFlag('flintTaken');
        give(ITEM_FLINT);
        return { line: 'Flint and steel. One good spark is all it takes.', took: ITEM_FLINT };
      },
      bread() {
        if (flag('breadTaken')) return { line: 'Only crumbs left on the board.' };
        setFlag('breadTaken');
        give(ITEM_BREAD);
        return { line: 'Marlow baked this bread this morning. Still warm.', took: ITEM_BREAD };
      },
      note() {
        setFlag('noteRead');
        say('Marlow', '“The lamp is dark, the storm is coming, and the Meridian is out there. Key, oil, flint — and mind the gull, she likes bread.”');
        return { line: 'Marlow’s note: “Key. Oil. Flint. The gull likes bread. Don’t keep the sea waiting.”' };
      },
      marlow() {
        say('Marlow', '“Go on, Wren. The lamp won’t light itself — and I’ve lit it forty years running. Your turn.”');
        return { line: 'Old Marlow, keeper of this light for forty years, warming his hands by the fire.' };
      },
      door() {
        return { scene: 'cliff', line: 'Out into the storm. The cliff path climbs to the lighthouse.' };
      },
      fire() {
        return { line: 'The fire crackles. Marlow says a keeper’s fire never goes out — unlike, tonight, the lamp.' };
      },
    },
    cliff: {
      door() {
        if (!flag('doorUnlocked')) {
          if (state.selected === ITEM_KEY) {
            setFlag('doorUnlocked');
            return { line: 'The key turns with a heavy clunk. The lighthouse door swings open.' };
          }
          return { line: 'Locked fast. The lighthouse door needs its brass key.' };
        }
        return { scene: 'engine', line: 'Inside, out of the rain. The engine room hums with cold iron.' };
      },
      gull() {
        if (flag('gearTaken')) return { line: 'The gull is gone, off to brag to the other gulls.' };
        if (state.selected === ITEM_BREAD) {
          remove(ITEM_BREAD);
          setFlag('gullFed');
          setFlag('gearTaken');
          give(ITEM_GEAR);
          return { line: 'The gull snatches the bread — and drops a bright brass gear at my feet!', took: ITEM_GEAR };
        }
        return { line: 'A grey gull, watching me with one bright eye. She looks hungry — and something brass glints in her nest.' };
      },
      lantern() {
        return { line: 'A broken storm lantern, its glass cracked. The lighthouse lamp is the one that matters tonight.' };
      },
      sign() {
        return { line: '“LIGHTHOUSE — 200 STEPS. MIND THE WIND.” The paint is peeling, but the warning is fresh.' };
      },
      sea() {
        return { line: 'Somewhere out there, the Meridian is fighting the storm. I can almost hear her bell.' };
      },
      cottageDoor() {
        return { scene: 'cottage', line: 'Back inside, where it is warm and dry — for a moment.' };
      },
    },
    engine: {
      furnace() {
        if (!flag('furnaceOiled')) {
          if (state.selected === ITEM_OIL) {
            setFlag('furnaceOiled');
            return { line: 'Oil glugs into the furnace. Now it needs a spark.' };
          }
          return { line: 'The furnace is cold and dry. It needs oil before anything will burn.' };
        }
        if (!flag('furnaceLit')) {
          if (state.selected === ITEM_FLINT) {
            setFlag('furnaceLit');
            return { line: 'A spark — a cough of flame — and the furnace roars awake!' };
          }
          return { line: 'The furnace is oiled and waiting. It needs a spark — flint and steel.' };
        }
        return { line: 'The furnace burns steady and hot, feeding the gears.' };
      },
      gearbox() {
        if (!flag('gearInstalled')) {
          if (state.selected === ITEM_GEAR) {
            remove(ITEM_GEAR);
            setFlag('gearInstalled');
            return { line: 'The brass gear slots home with a satisfying click. The gearbox is whole again.' };
          }
          return { line: 'The gearbox is missing a gear — a brass one, toothed, about the size of my palm.' };
        }
        return { line: 'The gearbox turns smoothly now, oiled by the furnace’s heat.' };
      },
      crank() {
        if (!flag('furnaceLit')) return { line: 'The crank won’t budge. The furnace is cold — the gears have no heart yet.' };
        if (!flag('gearInstalled')) return { line: 'The crank spins uselessly. The gearbox is missing its gear.' };
        if (flag('crankTurned')) return { line: 'The crank is already wound. Power is humming up the tower.' };
        setFlag('crankTurned');
        return { line: 'The crank turns — the whole tower shudders — and power hums up toward the lamp room!' };
      },
      stairs() {
        if (!flag('crankTurned')) return { line: 'The stairs wind up to the lamp room, but the lift is dead. The crank must be turned first.' };
        return { scene: 'lamp', line: 'Up the winding stair, two hundred steps, toward the lamp.' };
      },
      gauges() {
        return { line: flag('furnaceLit') ? 'The gauges tremble in the green. Pressure rising, just as Marlow taught me.' : 'The gauges sit at zero, needles asleep.' };
      },
      back() {
        return { scene: 'cliff', line: 'Back out into the storm.' };
      },
    },
    lamp: {
      lamp() {
        if (!flag('lampOiled')) {
          if (state.selected === ITEM_OIL) {
            setFlag('lampOiled');
            return { line: 'Oil fills the lamp’s reservoir. Now — a spark.' };
          }
          return { line: 'The great lamp is dark and dry. Its reservoir needs oil.' };
        }
        if (!flag('lampLit')) {
          if (state.selected === ITEM_FLINT) {
            setFlag('lampLit');
            state.won = true;
            state.wonAt = Date.now();
            say('Wren', '“Light! The light is back!”');
            return { line: 'A spark — and the lamp blazes! Its beam sweeps the storm, and out at sea, the Meridian answers with her bell.', win: true };
          }
          return { line: 'The lamp is oiled and waiting. One spark and the night turns to day.' };
        }
        return { line: 'The lamp burns bright and steady. The Meridian is safe.' };
      },
      lens() {
        return { line: flag('lampLit') ? 'The great Fresnel lens turns the flame into a sword of light.' : 'The Fresnel lens waits, dark glass, for the flame behind it.' };
      },
      window() {
        return { line: flag('lampLit') ? 'Through the glass: the Meridian, turning away from the rocks, safe.' : 'Through the glass: black sea, white foam, and the rocks waiting below.' };
      },
      stairs() {
        return { scene: 'engine', line: 'Down the winding stair, back to the engine room.' };
      },
    },
  };

  // ---- hotspot layout, per scene -----------------------------------------
  function hotspots() {
    const f = state.flags;
    switch (state.scene) {
      case 'cottage':
        return [
          hotspot('key', 'Brass Key', 196, 300, 46, 240, 'A brass key hangs on a hook by the door.', ACTIONS.cottage.key),
          hotspot('oil', 'Oil Can', 1084, 268, 46, 1000, 'A can of lamp oil on the shelf.', ACTIONS.cottage.oil),
          hotspot('flint', 'Drawer', 565, 520, 44, 565, 'A drawer in the workbench. Something metal inside?', ACTIONS.cottage.flint),
          hotspot('bread', 'Crusty Bread', 836, 430, 44, 836, 'Bread, still warm, on the table.', ACTIONS.cottage.bread),
          hotspot('note', 'Keeper’s Note', 420, 250, 40, 420, 'A note in Marlow’s hand, pinned above the fire.', ACTIONS.cottage.note),
          hotspot('marlow', 'Old Marlow', 330, 540, 56, 400, 'Old Marlow, keeper of this light for forty years.', ACTIONS.cottage.marlow),
          hotspot('fire', 'Fireplace', 640, 480, 60, 640, 'A low fire crackles in the hearth.', ACTIONS.cottage.fire),
          hotspot('door', 'To the Cliff Path', 1216, 470, 52, 1150, 'The door out to the cliff path — and the storm.', ACTIONS.cottage.door),
        ];
      case 'cliff':
        return [
          hotspot('door', 'Lighthouse Door', 1010, 550, 56, 980, f.doorUnlocked ? 'The lighthouse door stands open.' : 'The lighthouse door, locked fast.', ACTIONS.cliff.door),
          hotspot('gull', 'Grey Gull', 520, 250, 46, 520, 'A grey gull, watching with one bright eye.', ACTIONS.cliff.gull),
          hotspot('lantern', 'Broken Lantern', 300, 520, 42, 300, 'A broken storm lantern, its glass cracked.', ACTIONS.cliff.lantern),
          hotspot('sign', 'Warning Sign', 761, 330, 40, 761, 'A weathered sign: “LIGHTHOUSE — 200 STEPS.”', ACTIONS.cliff.sign),
          hotspot('sea', 'The Sea', 120, 470, 60, 160, 'The black sea, and somewhere out there, the Meridian.', ACTIONS.cliff.sea),
          hotspot('cottageDoor', 'Back to the Cottage', 90, 580, 44, 120, 'The path back down to the cottage.', ACTIONS.cliff.cottageDoor),
        ];
      case 'engine':
        return [
          hotspot('furnace', 'Furnace', 300, 420, 64, 360, f.furnaceLit ? 'The furnace roars, hot and bright.' : 'The great furnace, cold and dry.', ACTIONS.engine.furnace),
          hotspot('gearbox', 'Gearbox', 660, 400, 56, 660, f.gearInstalled ? 'The gearbox turns smoothly now.' : 'The gearbox, missing a gear.', ACTIONS.engine.gearbox),
          hotspot('crank', 'Crank', 940, 380, 52, 940, 'A great iron crank, stiff with disuse.', ACTIONS.engine.crank),
          hotspot('gauges', 'Pressure Gauges', 560, 210, 40, 560, 'Brass pressure gauges above the furnace.', ACTIONS.engine.gauges),
          hotspot('stairs', 'Stairs to the Lamp Room', 1180, 470, 50, 1120, 'The winding stair up to the lamp room.', ACTIONS.engine.stairs),
          hotspot('back', 'Back to the Cliff', 80, 520, 44, 140, 'The door back out to the storm.', ACTIONS.engine.back),
        ];
      case 'lamp':
        return [
          hotspot('lamp', 'The Great Lamp', 640, 300, 72, 640, f.lampLit ? 'The great lamp burns bright and steady.' : 'The great lamp, dark and dry.', ACTIONS.lamp.lamp),
          hotspot('lens', 'Fresnel Lens', 420, 260, 44, 420, 'The great Fresnel lens, dark glass.', ACTIONS.lamp.lens),
          hotspot('window', 'Storm Window', 1060, 300, 48, 1000, 'A window onto the black sea.', ACTIONS.lamp.window),
          hotspot('stairs', 'Stairs Down', 120, 520, 44, 180, 'The winding stair back down.', ACTIONS.lamp.stairs),
        ];
      default:
        return [];
    }
  }

  function objective() {
    const f = state.flags;
    if (state.won) return 'The light is back — the Meridian is safe!';
    if (state.scene === 'lamp') return 'Light the great lamp: oil, then a spark.';
    if (state.scene === 'engine') {
      if (!f.furnaceLit) return 'Wake the furnace: oil, then flint.';
      if (!f.gearInstalled) return 'The gearbox needs its brass gear.';
      if (!f.crankTurned) return 'Turn the crank to send power upward.';
      return 'Climb to the lamp room.';
    }
    if (state.scene === 'cliff') {
      if (!f.doorUnlocked) return 'Unlock the lighthouse door with the key.';
      if (!f.gearTaken) return 'The gull wants bread — she has something brass.';
      return 'Go inside the lighthouse.';
    }
    if (!f.noteRead) return 'Read Marlow’s note, then gather supplies.';
    return 'Gather key, oil and flint — then head out.';
  }

  function doHotspot(hs) {
    if (state.startedAt === null) state.startedAt = Date.now();
    state.moves += 1;
    const result = hs.use ? hs.use() : { line: hs.look };
    if (result && result.line) say('Wren', result.line);
    if (result && result.took) state.log.push(`Picked up ${ITEMS[result.took].name}.`);
    if (result && result.scene) {
      state.scene = result.scene;
      state.wren.x = SCENES[result.scene].startX;
      state.wren.y = SCENES[result.scene].groundY;
      state.wren.targetX = null;
      state.pending = null;
      state.dialogue = state.dialogue.slice(-1);
    }
    return result;
  }

  function clickHotspot(hs) {
    // Walk to the hotspot first, then act — unless already close.
    const dx = Math.abs(state.wren.x - hs.approach);
    if (dx > 60 && !state.won) {
      state.pending = { kind: 'hotspot', id: hs.id };
      state.wren.targetX = hs.approach;
      state.wren.walking = true;
      return;
    }
    doHotspot(hs);
  }

  function clickGround(x) {
    state.wren.targetX = Math.max(60, Math.min(FIELD_WIDTH - 60, x));
    state.wren.walking = true;
    state.pending = { kind: 'walk', x: state.wren.targetX };
  }

  function step(dt) {
    const w = state.wren;
    if (w.walking && w.targetX !== null) {
      const dx = w.targetX - w.x;
      const stepPx = WALK_SPEED * dt;
      if (Math.abs(dx) <= stepPx) {
        w.x = w.targetX;
        w.walking = false;
        w.targetX = null;
        if (state.pending && state.pending.kind === 'hotspot') {
          const hs = hotspots().find((h) => h.id === state.pending.id);
          state.pending = null;
          if (hs) doHotspot(hs);
        } else {
          state.pending = null;
        }
      } else {
        w.x += Math.sign(dx) * stepPx;
        w.facing = Math.sign(dx);
      }
    }
  }

  function reset() {
    const fresh = createWorld();
    // Replace state's contents in place (never the object itself: every
    // method above closes over this `state`).
    for (const k of Object.keys(state)) delete state[k];
    Object.assign(state, fresh.state);
  }

  return {
    state, hotspots, objective, say, give, has, remove, flag, setFlag,
    clickHotspot, clickGround, doHotspot, step, reset, SCENES, ITEMS,
  };
}

const FIELD_WIDTH = 1280;
