// Synthesised sound, no audio files: every effect is built with WebAudio,
// so the game plays offline. Audio starts only after a user gesture.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let rainNodes = null;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      return ctx;
    } catch {
      return null;
    }
  }

  function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
    const ac = ensure();
    if (!ac || muted) return;
    try {
      const t0 = ac.currentTime + when;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(gain, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g).connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch { /* sound is decoration, never fatal */ }
  }

  function noise(dur, gain, filterFreq) {
    const ac = ensure();
    if (!ac || muted) return;
    try {
      const len = Math.floor(ac.sampleRate * dur);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ac.createBufferSource();
      src.buffer = buf;
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = filterFreq;
      const g = ac.createGain();
      g.gain.value = gain;
      src.connect(filter).connect(g).connect(ac.destination);
      src.start();
    } catch { /* ignore */ }
  }

  return {
    unlock() { ensure(); },
    toggleMute() {
      muted = !muted;
      if (rainNodes) {
        try { rainNodes.gain.gain.value = muted ? 0 : 0.015; } catch { /* ignore */ }
      }
      return muted;
    },
    isMuted() { return muted; },
    click() { tone(660, 0.07, 'triangle', 0.06); },
    pickup() { tone(880, 0.1, 'sine', 0.1); tone(1318, 0.14, 'sine', 0.08, 0.07); },
    error() { tone(180, 0.16, 'sawtooth', 0.05); },
    success() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'sine', 0.1, i * 0.09));
    },
    thunder() { noise(1.2, 0.16, 220); },
    step() { tone(220, 0.04, 'triangle', 0.02); },
    startRain() {
      const ac = ensure();
      if (!ac || rainNodes) return;
      try {
        const len = ac.sampleRate * 2;
        const buf = ac.createBuffer(1, len, ac.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        const src = ac.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const filter = ac.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1200;
        filter.Q.value = 0.4;
        const g = ac.createGain();
        g.gain.value = muted ? 0 : 0.015;
        src.connect(filter).connect(g).connect(ac.destination);
        src.start();
        rainNodes = { src, gain: g };
      } catch { /* ignore */ }
    },
  };
}
