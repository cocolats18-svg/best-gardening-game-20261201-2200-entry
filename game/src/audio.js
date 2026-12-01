// Verdant Acres — every sound is synthesized with WebAudio: soft plucks for
// planting, a watery shimmer, a coin ding and a harvest arpeggio. No audio
// files, nothing fetched, and M mutes it all.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let musicTimer = 0;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, when = 0) {
    const ac = ensure();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t = ac.currentTime + when;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  const sounds = {
    plant() { tone(220, 0.12, 'triangle', 0.16); tone(330, 0.14, 'triangle', 0.1, 0.05); },
    dig() { tone(110, 0.1, 'sine', 0.2); tone(90, 0.12, 'sine', 0.14, 0.06); },
    water() { tone(880, 0.18, 'sine', 0.07); tone(1174, 0.22, 'sine', 0.06, 0.08); tone(1568, 0.2, 'sine', 0.04, 0.16); },
    harvest() { [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.14, i * 0.06)); },
    coin() { tone(988, 0.12, 'square', 0.06); tone(1319, 0.2, 'square', 0.06, 0.08); },
    pull() { tone(180, 0.1, 'triangle', 0.14); tone(140, 0.12, 'triangle', 0.1, 0.05); },
    day() { tone(392, 0.25, 'sine', 0.1); tone(523, 0.3, 'sine', 0.09, 0.12); },
    error() { tone(140, 0.16, 'sawtooth', 0.05); },
    fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.13, i * 0.12)); },
  };

  return {
    play(name) {
      if (sounds[name]) sounds[name]();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    // A lazy pentatonic music-box: one soft note every couple of seconds.
    music(dt) {
      if (muted) return;
      musicTimer -= dt;
      if (musicTimer <= 0) {
        musicTimer = 1.6 + Math.random() * 1.4;
        const scale = [523, 587, 659, 784, 880];
        tone(scale[Math.floor(Math.random() * scale.length)], 0.9, 'sine', 0.025);
      }
    },
    unlock() {
      ensure();
    },
  };
}
