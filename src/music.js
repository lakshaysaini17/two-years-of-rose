/**
 * Gentle Web Audio API instrumental inspired by the melodic contour of "Teri Deewani"
 * (soft warm electric-harp/piano tones with dreamy delay & subtle ambient pad).
 * Starts cleanly on user interaction so it works reliably across iOS & Android browsers.
 */
export function createTeriDeewaniSynth() {
  let ctx = null;
  let masterGain = null;
  let delayNode = null;
  let isPlaying = false;
  let stepTimer = null;
  let stepIndex = 0;

  // Frequencies (Hz) in D minor / Kafi-Dorian feel
  const NOTE = {
    D3: 146.83,
    A3: 220.0,
    D4: 293.66,
    E4: 329.63,
    F4: 349.23,
    G4: 392.0,
    A4: 440.0,
    Bb4: 466.16,
    C5: 523.25,
    D5: 587.33,
    E5: 659.25,
    F5: 698.46,
  };

  // Gentle lyrical phrasing inspired by "Preet ki lat mohe... Teri deewani..."
  const MELODY = [
    // Phrase 1: "Preet ki lat mohe aisi laagi..."
    { f: NOTE.A4, d: 0.45, pad: NOTE.D3 },
    { f: NOTE.Bb4, d: 0.35 },
    { f: NOTE.A4, d: 0.4 },
    { f: NOTE.G4, d: 0.35 },
    { f: NOTE.F4, d: 0.45 },
    { f: NOTE.G4, d: 0.4 },
    { f: NOTE.E4, d: 0.55 },
    { f: NOTE.D4, d: 0.7, pad: NOTE.A3 },

    // Phrase 2: "Ho gayi main matwaari..."
    { f: NOTE.D4, d: 0.35 },
    { f: NOTE.F4, d: 0.35 },
    { f: NOTE.G4, d: 0.45 },
    { f: NOTE.A4, d: 0.55, pad: NOTE.D3 },
    { f: NOTE.G4, d: 0.4 },
    { f: NOTE.F4, d: 0.4 },
    { f: NOTE.E4, d: 0.45 },
    { f: NOTE.D4, d: 0.75 },

    // Phrase 3: "Teri deewani, teri deewani..." (rising motif)
    { f: NOTE.A4, d: 0.4, pad: NOTE.D3 },
    { f: NOTE.C5, d: 0.4 },
    { f: NOTE.D5, d: 0.55 },
    { f: NOTE.C5, d: 0.4 },
    { f: NOTE.Bb4, d: 0.45 },
    { f: NOTE.A4, d: 0.65, pad: NOTE.A3 },

    { f: NOTE.G4, d: 0.4 },
    { f: NOTE.A4, d: 0.4 },
    { f: NOTE.Bb4, d: 0.45 },
    { f: NOTE.A4, d: 0.4 },
    { f: NOTE.G4, d: 0.45 },
    { f: NOTE.F4, d: 0.45 },
    { f: NOTE.E4, d: 0.45 },
    { f: NOTE.D4, d: 0.95, pad: NOTE.D3 },
  ];

  function ensureContext() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    ctx = new AudioCtx();

    masterGain = ctx.createGain();
    masterGain.gain.value = 0.24;

    // Warm echo tail
    delayNode = ctx.createDelay(1.0);
    delayNode.delayTime.value = 0.34;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.32;
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 1800;

    delayNode.connect(delayFilter);
    delayFilter.connect(feedback);
    feedback.connect(delayNode);
    delayFilter.connect(masterGain);

    masterGain.connect(ctx.destination);
  }

  function playPluck(freq, duration = 0.5, volume = 0.28) {
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(680, now + duration + 0.35);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(volume, now + 0.035);
    env.gain.exponentialRampToValueAtTime(0.0008, now + duration + 0.55);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.value = 0.22;

    osc1.connect(filter);
    osc2.connect(harmonicGain);
    harmonicGain.connect(filter);

    filter.connect(env);
    env.connect(masterGain);
    env.connect(delayNode);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.65);
    osc2.stop(now + duration + 0.65);
  }

  function playPad(freq) {
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.12, now + 0.45);
    env.gain.exponentialRampToValueAtTime(0.0008, now + 2.6);

    osc.connect(env);
    env.connect(masterGain);
    osc.start(now);
    osc.stop(now + 2.7);
  }

  function scheduleNext() {
    if (!isPlaying) return;
    const note = MELODY[stepIndex % MELODY.length];
    stepIndex++;

    playPluck(note.f, note.d, 0.28);
    if (note.pad) {
      playPad(note.pad);
    }

    stepTimer = setTimeout(scheduleNext, note.d * 1000);
  }

  return {
    async start() {
      ensureContext();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      if (isPlaying) return;
      isPlaying = true;
      scheduleNext();
    },
    stop() {
      isPlaying = false;
      if (stepTimer) {
        clearTimeout(stepTimer);
        stepTimer = null;
      }
    },
    async toggle() {
      if (isPlaying) {
        this.stop();
        return false;
      }
      await this.start();
      return true;
    },
    playSparkleChime() {
      if (!ctx || !isPlaying) return;
      playPluck(NOTE.D5, 0.25, 0.18);
      setTimeout(() => playPluck(NOTE.F5, 0.35, 0.16), 90);
    },
    get playing() {
      return isPlaying;
    },
  };
}
