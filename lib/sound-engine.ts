/**
 * Background sounds, made live in the browser with Web Audio: looped noise shaped by filters, with slow
 * waves on the volume and tone so it never sounds static. The pond is built from thousands of small
 * bubbles instead, because that is what trickling water is. No audio files. Browser only.
 */

export const SOUND_IDS = ["rain", "waves", "wind", "pond"] as const;
export type SoundId = (typeof SOUND_IDS)[number];

/** A slow wave that moves a value up and down by `depth`, `hz` times per second. */
interface Sway {
  hz: number;
  depth: number;
}

interface Layer {
  source: "white" | "brown" | "bubbles";
  filter: BiquadFilterType;
  freq: number;
  q?: number;
  gain: number;
  swayGain?: Sway;
  swayFreq?: Sway;
}

const RECIPES: Record<SoundId, Layer[]> = {
  rain: [
    { source: "white", filter: "bandpass", freq: 5200, q: 0.35, gain: 0.2, swayGain: { hz: 0.07, depth: 0.04 } }, // drops on leaves
    { source: "white", filter: "bandpass", freq: 1400, q: 0.5, gain: 0.14, swayGain: { hz: 0.11, depth: 0.03 } },
    { source: "brown", filter: "lowpass", freq: 420, gain: 0.35 }, // the soft roar behind it
  ],
  waves: [
    { source: "brown", filter: "lowpass", freq: 650, gain: 0.5, swayGain: { hz: 0.09, depth: 0.4 } }, // swell
    { source: "white", filter: "bandpass", freq: 2100, q: 0.5, gain: 0.07, swayGain: { hz: 0.09, depth: 0.065 } }, // foam
    { source: "brown", filter: "lowpass", freq: 180, gain: 0.4, swayGain: { hz: 0.05, depth: 0.15 } },
  ],
  wind: [
    { source: "brown", filter: "bandpass", freq: 420, q: 0.9, gain: 1.1, swayGain: { hz: 0.07, depth: 0.5 }, swayFreq: { hz: 0.05, depth: 170 } },
    { source: "white", filter: "bandpass", freq: 3200, q: 0.6, gain: 0.05, swayGain: { hz: 0.13, depth: 0.035 } }, // grass
  ],
  // No sways here: a filter that sweeps on a steady beat sounds like a "wah-wah", not like water.
  pond: [
    { source: "bubbles", filter: "lowpass", freq: 6500, q: 0.5, gain: 1 }, // trickle
    { source: "white", filter: "bandpass", freq: 1900, q: 0.4, gain: 0.032 }, // water running behind it
    { source: "brown", filter: "lowpass", freq: 300, gain: 0.045 },
  ],
};

/** Measured so the four sounds are equally loud, and none distorts at full volume. */
const LEVEL: Record<SoundId, number> = { rain: 0.62, waves: 0.62, wind: 0.8, pond: 2.24 };
const MAX_GAIN = 1.3;

const LOOP_SECONDS: Record<Layer["source"], number> = { white: 9, brown: 9, bubbles: 24 };
const FADE_SECONDS = 0.8;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let volume = 0.5;
const bufferCache = new Map<string, AudioBuffer>();

/** Two channels of raw sound that loop without a click. */
function loopBuffer(ac: BaseAudioContext, kind: Layer["source"]): AudioBuffer {
  const cached = bufferCache.get(kind);
  if (cached && cached.sampleRate === ac.sampleRate) return cached;
  const buffer = ac.createBuffer(2, LOOP_SECONDS[kind] * ac.sampleRate, ac.sampleRate);
  const left = buffer.getChannelData(0);
  const right = buffer.getChannelData(1);
  if (kind === "bubbles") {
    fillBubbles(left, right, ac.sampleRate);
  } else {
    fillNoise(left, kind);
    fillNoise(right, kind);
  }
  bufferCache.set(kind, buffer);
  return buffer;
}

function fillNoise(out: Float32Array, kind: "white" | "brown") {
  for (let i = 0; i < out.length; i++) out[i] = Math.random() * 2 - 1;
  if (kind === "white") return;
  let last = 0;
  // Run twice over the same noise: the second pass starts where the first ended, so the loop joins up.
  const white = out.slice();
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < out.length; i++) {
      last = (last + 0.02 * white[i]) / 1.02;
      out[i] = last * 3.5;
    }
  }
}

const BUBBLES_PER_SECOND = 420;
const SINE_STEPS = 4096; // a power of two

/**
 * Trickling water: every bubble is a tiny click and a ringing tone that fades within a few hundredths of
 * a second, at a random time, size and place. Small bubbles ring higher and fade faster; some bend
 * upwards as they reach the surface. Bubbles near the end run on into the start, so the loop joins up.
 */
function fillBubbles(left: Float32Array, right: Float32Array, rate: number) {
  const length = left.length;
  const seconds = length / rate;
  const swell = 0.0006 * rate;
  // Looked up instead of worked out for every sample: this runs when play is pressed and must not stall the page.
  const sine = Float32Array.from({ length: SINE_STEPS }, (_, i) => Math.sin((i / SINE_STEPS) * 2 * Math.PI));
  const random = seededRandom(7);
  const flurry = wander(random, Math.round(seconds * 5)); // short bursts of bubbles
  const flow = wander(random, Math.round(seconds / 2)); // the water running a little stronger and weaker

  for (let n = BUBBLES_PER_SECOND * seconds; n > 0; n--) {
    let at = random();
    while (random() > (0.35 + 0.65 * flurry(at)) * (0.6 + 0.4 * flow(at))) at = random();
    const start = Math.floor(at * length);

    const hz = 600 * 14 ** random() ** 0.6;
    const radius = 3.26 / hz; // metres
    const rises = random() < 0.12;
    const bend = rises ? 0.3 + 0.8 * random() : 0.1 * random();
    // Higher is a shorter ring. At 0.7 and 1.2 it sounded "plinky"; 0.95 and 1.5 was close.
    const fade = (rises ? 1.2 : 1.85) * (0.13 / radius + 0.0072 / radius ** 1.5);
    const loud = 0.05 + 0.14 * random() ** 7;
    const pan = 0.5 + 0.35 * (random() * 2 - 1);
    const toLeft = loud * Math.cos((pan * Math.PI) / 2);
    const toRight = loud * Math.sin((pan * Math.PI) / 2);

    const samples = Math.ceil((4.5 / fade) * rate);
    const ringKeep = Math.exp(-fade / rate); // how much is left after each sample
    const clickKeep = Math.exp(-1 / (0.0007 * rate));
    const step = (hz * SINE_STEPS) / rate;
    let phase = 0;
    let ring = 1;
    let click = 0.8;
    let k = start;
    for (let i = 0; i < samples; i++) {
      const age = i / samples;
      phase += step * (1 + bend * age * age);
      let value = sine[phase & (SINE_STEPS - 1)] * ring;
      if (i < swell) value *= i / swell;
      if (age > 0.85) value *= (1 - age) / 0.15; // down to nothing, without a tick
      if (click > 0.002) value += (random() * 2 - 1) * click;
      ring *= ringKeep;
      click *= clickKeep;
      left[k] += toLeft * value;
      right[k] += toRight * value;
      if (++k === length) k = 0;
    }
  }
}

/** The same bubbles every time, so the level checks hold for what is played. */
function seededRandom(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** A smooth random line between 0 and 1 over `points` random heights. Takes 0-1 and ends where it began. */
function wander(random: () => number, points: number): (at: number) => number {
  const heights = Array.from({ length: points }, random);
  return (at) => {
    const x = at * points;
    const i = Math.floor(x);
    const ease = (1 - Math.cos((x - i) * Math.PI)) / 2;
    return heights[i % points] * (1 - ease) + heights[(i + 1) % points] * ease;
  };
}

/** Builds one sound into `out` and starts it. Exported for level checks with an OfflineAudioContext. */
export function buildSound(ac: BaseAudioContext, id: SoundId, out: AudioNode): AudioScheduledSourceNode[] {
  const sources: AudioScheduledSourceNode[] = [];
  const sway = ({ hz, depth }: Sway, param: AudioParam) => {
    const osc = ac.createOscillator();
    const amount = ac.createGain();
    osc.frequency.value = hz;
    amount.gain.value = depth;
    osc.connect(amount).connect(param);
    sources.push(osc);
  };
  const level = ac.createGain();
  level.gain.value = LEVEL[id];
  level.connect(out);
  for (const layer of RECIPES[id]) {
    const source = ac.createBufferSource();
    source.buffer = loopBuffer(ac, layer.source);
    source.loop = true;
    const filter = ac.createBiquadFilter();
    filter.type = layer.filter;
    filter.frequency.value = layer.freq;
    filter.Q.value = layer.q ?? 0.7;
    const gain = ac.createGain();
    gain.gain.value = layer.gain;
    if (layer.swayFreq) sway(layer.swayFreq, filter.frequency);
    if (layer.swayGain) sway(layer.swayGain, gain.gain);
    source.connect(filter).connect(gain).connect(level);
    sources.push(source);
  }
  sources.forEach((s) => s.start());
  return sources;
}

/** Browsers only allow sound after a click or key press, so call this from the event handler. */
export function unlockAudio() {
  if (!ctx || !master) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = loudness(volume);
    master.connect(ctx.destination);
  }
  void ctx.resume();
  return { ctx, master };
}

/** Hearing is not linear: a curve makes the slider feel even. */
const loudness = (v: number) => v ** 1.5 * MAX_GAIN;

/** 0-100 */
export function setSoundVolume(percent: number) {
  volume = percent / 100;
  if (ctx && master) master.gain.setTargetAtTime(loudness(volume), ctx.currentTime, 0.05);
}

/** Fades a sound in. Returns a function that fades it out and stops it. */
export function startSound(id: SoundId): () => void {
  const { ctx: ac, master: bus } = unlockAudio();
  const fade = ac.createGain();
  fade.gain.value = 0;
  fade.gain.setTargetAtTime(1, ac.currentTime, FADE_SECONDS / 3);
  fade.connect(bus);
  const sources = buildSound(ac, id, fade);
  return () => {
    fade.gain.cancelScheduledValues(ac.currentTime);
    fade.gain.setTargetAtTime(0, ac.currentTime, FADE_SECONDS / 5);
    sources.forEach((s) => s.stop(ac.currentTime + FADE_SECONDS));
    window.setTimeout(() => fade.disconnect(), FADE_SECONDS * 1000 + 100);
  };
}

/** Two soft notes for the end of a focus round or break. */
export function playChime() {
  const { ctx: ac } = unlockAudio();
  [659.25, 987.77].forEach((hz, i) => {
    const at = ac.currentTime + i * 0.22;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.frequency.value = hz;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(0.16, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0005, at + 1.4);
    osc.connect(gain).connect(ac.destination);
    osc.start(at);
    osc.stop(at + 1.5);
  });
}
