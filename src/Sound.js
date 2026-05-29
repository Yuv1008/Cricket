export class Sound {
  constructor() {
    this._ctx  = null;
    this._muted = false;
    this._ambientNode = null;
  }

  _ctx2() {
    if (!this._ctx) this._ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this._ctx.state === 'suspended') this._ctx.resume();
    return this._ctx;
  }

  
  batCrack(power = 0.8) {
    if (this._muted) return;
    const ctx = this._ctx2();
    const len = Math.floor(ctx.sampleRate * 0.18);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d   = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t   = i / ctx.sampleRate;
      const env = Math.exp(-t * 28 * (1.5 - power * 0.5));
      d[i] = (Math.random() * 2 - 1) * env * power * 1.1;
    }
    const src  = ctx.createBufferSource();
    src.buffer = buf;
    const gain = ctx.createGain();
    gain.gain.value = 0.55;
    src.connect(gain); gain.connect(ctx.destination);
    src.start();
  }

  
  crowdBurst(intensity = 1.0, dur = 1.8) {
    if (this._muted) return;
    const ctx = this._ctx2();
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d   = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t   = i / ctx.sampleRate;
      const env = Math.min(t * 4, 1) * Math.exp(-t * 1.1 / dur);
      d[i] = (Math.random() * 2 - 1) * env;
    }
    const src  = ctx.createBufferSource();
    src.buffer = buf;
    const lp   = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 1200;
    const gain = ctx.createGain();
    gain.gain.value = intensity * 0.28;
    src.connect(lp); lp.connect(gain); gain.connect(ctx.destination);
    src.start();
  }

  
  startAmbience() {
    if (this._muted || this._ambientNode) return;
    const ctx = this._ctx2();
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d   = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const lp   = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 500;
    const gain = ctx.createGain();
    gain.gain.value = 0.06;
    src.connect(lp); lp.connect(gain); gain.connect(ctx.destination);
    src.start();
    this._ambientNode = { src, gain };
  }

  spikeAmbience(level = 1.0, dur = 2.0) {
    if (!this._ambientNode) return;
    const g = this._ambientNode.gain;
    const ctx = this._ctx2();
    g.gain.cancelScheduledValues(ctx.currentTime);
    g.gain.setValueAtTime(g.gain.value, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.06 + level * 0.20, ctx.currentTime + 0.05);
    g.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + dur);
  }

  
  _bell(freq = 880, vol = 0.35, dur = 1.6) {
    const ctx = this._ctx2();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine'; osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur);
  }

  
  _wicketTone() {
    const ctx = this._ctx2();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(440, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.55);
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.55);
  }

  
  ballBounce() {
    if (this._muted) return;
    const ctx = this._ctx2();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.30, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.10);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.12);
  }

  
  six(power = 1.0) {
    this.batCrack(power);
    this._bell(1100, 0.40, 2.0);
    setTimeout(() => { this.crowdBurst(1.5, 3.0); this.spikeAmbience(1.4, 3.5); }, 120);
  }

  four(power = 0.9) {
    this.batCrack(power);
    this._bell(880, 0.32, 1.4);
    setTimeout(() => { this.crowdBurst(1.0, 2.0); this.spikeAmbience(0.9, 2.5); }, 90);
  }

  runs(n, power = 0.7) {
    this.batCrack(power);
    if (n > 0) setTimeout(() => this.spikeAmbience(0.35 * n, 1.2), 60);
  }

  dot(power = 0.5) {
    this.batCrack(power * 0.5);
  }

  miss() {
    const ctx = this._ctx2();
    const osc = ctx.createOscillator();
    const g   = ctx.createGain();
    osc.type = 'sine'; osc.frequency.value = 200;
    g.gain.setValueAtTime(0.12, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.25);
  }

  wicket() {
    this._wicketTone();
    setTimeout(() => this.crowdBurst(0.5, 1.0), 200);
  }

  delivery() {
    
    if (this._muted) return;
    this.spikeAmbience(0.15, 1.0);
  }

  levelComplete() {
    this._bell(660, 0.3, 1.0);
    setTimeout(() => this._bell(880, 0.3, 1.0), 200);
    setTimeout(() => this._bell(1100, 0.4, 1.5), 400);
    setTimeout(() => this.crowdBurst(2.0, 4.0), 300);
  }

  mute()   { this._muted = true;  if (this._ambientNode) this._ambientNode.gain.gain.value = 0; }
  unmute() { this._muted = false; if (this._ambientNode) this._ambientNode.gain.gain.value = 0.06; }
  get muted() { return this._muted; }
}

export function classifyShot(dx, dz, loft, power) {
  
  
  const absX = Math.abs(dx);
  const angle = Math.atan2(Math.abs(dx), Math.max(dz, 0.001)); 

  
  if (dz < -0.05) {
    if (dx < -0.25) return loft ? 'PULL SHOT'    : 'PULL SHOT';
    if (dx >  0.25) return loft ? 'HOOK SHOT'    : 'HOOK SHOT';
    return 'DEFENSIVE BLOCK';
  }

  
  if (angle > 1.15) {
    return dx < 0 ? 'SWEEP' : 'REVERSE SWEEP';
  }

  
  if (absX > 0.55 && dz < 0.35) {
    return dx < 0 ? 'CUT SHOT' : 'LEG GLANCE';
  }

  
  if (dz >= 0.35) {
    if (angle < 0.22) return loft ? 'STRAIGHT SIX'   : 'STRAIGHT DRIVE';
    if (dx < 0)       return loft ? 'LOFTED DRIVE'   : 'COVER DRIVE';
    if (dx > 0.30)    return loft ? 'HELICOPTER SHOT' : 'FLICK';
    return loft ? 'ON DRIVE' : 'ON DRIVE';
  }

  
  if (dx < -0.35) return 'OFF DRIVE';
  if (dx >  0.35) return 'LEG GLANCE';

  return power > 0.7 ? 'BIG HIT' : 'NUDGE';
}
