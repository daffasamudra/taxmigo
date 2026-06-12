// ====== Sound Engine (WebAudio, synth ringan) ======
window.Sfx = (function () {
  let ctx = null, on = true;

  function ensure() {
    if (!on) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // nada tunggal dengan glide opsional
  function tone({ f = 600, f2 = null, dur = 0.12, type = 'sine', gain = 0.14, delay = 0 }) {
    const c = ensure(); if (!c) return;
    const t0 = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }

  return {
    setOn(v) { on = v; },
    isOn() { return on; },
    click()  { tone({ f: 520, f2: 640, dur: 0.05, type: 'triangle', gain: 0.08 }); },
    pop()    { tone({ f: 300, f2: 480, dur: 0.08, type: 'sine', gain: 0.1 }); },
    coin()   { tone({ f: 988, dur: 0.07, type: 'square', gain: 0.05 });
               tone({ f: 1319, dur: 0.16, type: 'square', gain: 0.05, delay: 0.07 }); },
    good()   { tone({ f: 523, dur: 0.09, type: 'triangle', gain: 0.1 });
               tone({ f: 659, dur: 0.09, type: 'triangle', gain: 0.1, delay: 0.08 });
               tone({ f: 784, dur: 0.18, type: 'triangle', gain: 0.1, delay: 0.16 }); },
    bad()    { tone({ f: 220, f2: 150, dur: 0.25, type: 'sawtooth', gain: 0.06 }); },
    build()  { [262, 330, 392, 523].forEach((f, i) =>
                 tone({ f, dur: 0.16, type: 'triangle', gain: 0.11, delay: i * 0.11 }));
               tone({ f: 659, dur: 0.4, type: 'triangle', gain: 0.1, delay: 0.46 }); },
    level()  { [392, 494, 587, 784].forEach((f, i) =>
                 tone({ f, dur: 0.12, type: 'square', gain: 0.05, delay: i * 0.09 })); },
    tick()   { tone({ f: 880, dur: 0.03, type: 'sine', gain: 0.04 }); },
    whoosh() { tone({ f: 200, f2: 700, dur: 0.18, type: 'sine', gain: 0.06 }); },
  };
})();
