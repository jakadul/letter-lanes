// Alley sounds made on the fly with WebAudio: the rumble of a roll, the crash of pins, a strike fanfare,
// a spare chime, the buzz of a refused word and the click of a letter.

export class AlleySound {
  constructor() {
    this.ctx = null;
    this.out = null;
    this.noiseBuffer = null;
    this.muted = false;
  }

  /** Browsers only allow sound after a key press or click: call this from one. */
  wake() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.out = this.ctx.createGain();
      this.out.gain.value = 0.55;
      this.out.connect(this.ctx.destination);
      const length = this.ctx.sampleRate;
      this.noiseBuffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggle() {
    this.muted = !this.muted;
    return this.muted;
  }

  ready() {
    return this.ctx && !this.muted;
  }

  tone(freq, at, duration, type = 'triangle', gain = 0.14) {
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    env.gain.setValueAtTime(0.0001, at);
    env.gain.exponentialRampToValueAtTime(gain, at + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    osc.connect(env).connect(this.out);
    osc.start(at);
    osc.stop(at + duration + 0.05);
  }

  hiss(at, duration, filterType, freq, gain, q = 1, attack = 0.005) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    filter.Q.value = q;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, at);
    env.gain.exponentialRampToValueAtTime(gain, at + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    src.connect(filter).connect(env).connect(this.out);
    src.start(at, Math.random() * 0.5);
    src.stop(at + duration + 0.05);
  }

  roll(seconds = 0.9) {
    if (!this.ready()) return;
    this.hiss(this.ctx.currentTime, seconds, 'lowpass', 260, 0.7, 0.7, seconds * 0.6);
  }

  crash(pins, delay = 0.62) {
    if (!this.ready() || pins === 0) return;
    const at = this.ctx.currentTime + delay;
    for (let k = 0; k < pins; k++) {
      const t = at + k * 0.03 + Math.random() * 0.03;
      this.hiss(t, 0.14 + Math.random() * 0.1, 'bandpass', 1500 + Math.random() * 1800, 0.45, 1.6);
      this.tone(520 + Math.random() * 600, t, 0.09, 'square', 0.04);
    }
  }

  strike() {
    if (!this.ready()) return;
    const at = this.ctx.currentTime + 0.7;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this.tone(f, at + i * 0.09, 0.32, 'square', 0.07));
  }

  spare() {
    if (!this.ready()) return;
    const at = this.ctx.currentTime + 0.7;
    [659.25, 987.77].forEach((f, i) => this.tone(f, at + i * 0.12, 0.4, 'triangle', 0.16));
  }

  refuse() {
    if (!this.ready()) return;
    this.tone(110, this.ctx.currentTime, 0.28, 'sawtooth', 0.08);
  }

  tick() {
    if (!this.ready()) return;
    this.tone(1400 + Math.random() * 200, this.ctx.currentTime, 0.04, 'sine', 0.05);
  }
}
