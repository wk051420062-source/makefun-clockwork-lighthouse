// Screenshot scenes behind ?shot=start|play|puzzle|end (with &seed=N).
// Each one sets the world to a fixed, real game state — the same state a
// player reaches by playing — so the frame is what the game really looks
// like and the same seed always gives the same frame.
import { SCREEN_PLAY, SCREEN_WIN } from './render.js';

export function stageShot(name, world) {
  const s = world.state;
  // Fresh start, then dress the scene.
  world.reset();
  const st = world.state;
  // Fixed clock values: the win screen's timer reads the same every run.
  st.startedAt = 1000000;
  st.moves = name === 'end' ? 24 : name === 'puzzle' ? 15 : 6;

  if (name === 'play') {
    st.scene = 'cliff';
    st.wren.x = 520;
    st.wren.y = 606;
    st.wren.facing = 1;
    world.setFlag('keyTaken');
    world.setFlag('oilTaken');
    world.give('key');
    world.give('oil');
    world.say('Marlow', '“The lamp is dark, the storm is coming, and the Meridian is out there. Key, oil, flint — and mind the gull, she likes bread.”');
    world.say('Wren', 'The lighthouse door is locked fast. Good thing I kept the brass key.');
    return { screen: SCREEN_PLAY, t: 3.2 };
  }

  if (name === 'puzzle') {
    st.scene = 'engine';
    st.wren.x = 660;
    st.wren.y = 606;
    st.wren.facing = -1;
    world.setFlag('keyTaken');
    world.setFlag('oilTaken');
    world.setFlag('flintTaken');
    world.setFlag('breadTaken');
    world.setFlag('doorUnlocked');
    world.setFlag('gullFed');
    world.setFlag('gearTaken');
    world.setFlag('furnaceOiled');
    world.setFlag('furnaceLit');
    world.give('gear');
    world.give('flint');
    world.say('Wren', 'The furnace roars — but the gearbox is still missing its gear, and the crank won’t turn without it.');
    return { screen: SCREEN_PLAY, t: 5.0 };
  }

  if (name === 'end') {
    st.scene = 'lamp';
    st.wren.x = 520;
    st.wren.y = 606;
    st.wren.facing = 1;
    world.setFlag('keyTaken');
    world.setFlag('oilTaken');
    world.setFlag('flintTaken');
    world.setFlag('breadTaken');
    world.setFlag('doorUnlocked');
    world.setFlag('gullFed');
    world.setFlag('gearTaken');
    world.setFlag('furnaceOiled');
    world.setFlag('furnaceLit');
    world.setFlag('gearInstalled');
    world.setFlag('crankTurned');
    world.setFlag('lampOiled');
    world.setFlag('lampLit');
    world.give('oil');
    world.give('flint');
    st.won = true;
    st.wonAt = st.startedAt + 1000 * 60 * 9; // 9:00 elapsed, fixed
    st.moves = 24;
    world.say('Wren', '“Light! The light is back!”');
    return { screen: SCREEN_WIN, t: 7.0 };
  }

  // Default: start — the cottage, early play, two objects already in the pack.
  st.scene = 'cottage';
  st.wren.x = 760;
  st.wren.y = 600;
  st.wren.facing = -1;
  world.setFlag('keyTaken');
  world.setFlag('breadTaken');
  world.give('key');
  world.give('bread');
  world.say('Marlow', '“The lamp is dark, the storm is coming, and the Meridian is out there. Key, oil, flint — and mind the gull, she likes bread.”');
  return { screen: SCREEN_PLAY, t: 1.6 };
}
