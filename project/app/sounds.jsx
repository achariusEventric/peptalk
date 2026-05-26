// Web Audio: paper rustle + chime — created on demand
// Exports window.playOpenSound() / window.playClickSound()

(function() {
  let ctx = null;
  function ensureCtx() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
      catch (e) { return null; }
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // Paper rustle: filtered white noise burst
  function playRustle(durMs = 600, gain = 0.18) {
    const ac = ensureCtx(); if (!ac) return;
    const dur = durMs / 1000;
    const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1);
    const src = ac.createBufferSource(); src.buffer = buf;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 0.8;
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 500;
    const g = ac.createGain();
    const now = ac.currentTime;
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(hp).connect(bp).connect(g).connect(ac.destination);
    src.start(now); src.stop(now + dur);
  }

  // Single wind-chime tone: sine fundamental + small inharmonic partials, long decay
  function playChimeNote(freq, gain = 0.09, delayMs = 0, durMs = 2600) {
    const ac = ensureCtx(); if (!ac) return;
    const dur = durMs / 1000;
    const start = ac.currentTime + delayMs / 1000;

    // Bus with a touch of bandpass shimmer
    const bus = ac.createGain();
    bus.gain.value = 1;
    bus.connect(ac.destination);

    // Inharmonic partials approximating a small metal chime
    const partials = [
      { ratio: 1.0,    g: 1.0,  type: 'sine'     },
      { ratio: 2.76,   g: 0.42, type: 'sine'     },
      { ratio: 5.40,   g: 0.22, type: 'sine'     },
      { ratio: 8.93,   g: 0.10, type: 'triangle' }
    ];
    partials.forEach((p, i) => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = p.type;
      o.frequency.value = freq * p.ratio * (1 + (Math.random() - 0.5) * 0.0012);
      // Strike envelope: very fast attack, slow exponential decay
      const peak = gain * p.g;
      g.gain.setValueAtTime(0.00001, start);
      g.gain.exponentialRampToValueAtTime(peak, start + 0.008);
      // Higher partials decay faster
      const partialDur = dur * (1 - i * 0.18);
      g.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(partialDur, 0.3));
      o.connect(g).connect(bus);
      o.start(start);
      o.stop(start + dur + 0.1);
    });

    // Soft mallet click at strike
    const click = ac.createOscillator();
    const cg = ac.createGain();
    click.type = 'sine';
    click.frequency.value = freq * 3.2;
    cg.gain.setValueAtTime(0.00001, start);
    cg.gain.exponentialRampToValueAtTime(gain * 0.25, start + 0.003);
    cg.gain.exponentialRampToValueAtTime(0.0001, start + 0.05);
    click.connect(cg).connect(bus);
    click.start(start); click.stop(start + 0.08);
  }

  // Wind chime cluster — pentatonic notes in random order with gentle timing
  function playWindChime(gain = 0.09) {
    // C5 pentatonic: C, D, E, G, A, C6 — pleasant, no dissonance
    const notes = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51];
    // Pick 5-6 notes, shuffle, play with small random offsets like chimes drifting
    const picks = [];
    const pool = [...notes];
    const n = 5 + Math.floor(Math.random() * 2);
    for (let i = 0; i < n; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      picks.push(pool.splice(idx, 1)[0]);
    }
    let t = 0;
    picks.forEach((f, i) => {
      // Slightly louder lows, softer highs
      const g = gain * (f < 800 ? 1 : 0.75);
      // Some notes overlap, some are spaced
      t += 40 + Math.random() * 180;
      playChimeNote(f, g, t, 2400 + Math.random() * 1400);
    });
  }

  // Soft click on hover/idle
  function playClick() {
    const ac = ensureCtx(); if (!ac) return;
    const now = ac.currentTime;
    const o = ac.createOscillator(); const g = ac.createGain();
    o.type = 'triangle'; o.frequency.value = 1200;
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.06, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    o.connect(g).connect(ac.destination);
    o.start(now); o.stop(now + 0.12);
  }

  window.playOpenSound = function(soundOn) {
    if (!soundOn) return;
    // Very brief rustle as the flap lifts, chime almost immediately on top
    playRustle(360, 0.10);
    setTimeout(() => playWindChime(0.10), 40);
  };

  window.playClickSound = function(soundOn) {
    if (!soundOn) return;
    playClick();
  };

  window.playUnsealSound = function(soundOn) {
    if (!soundOn) return;
    playRustle(280, 0.12);
  };
})();
