// Tideglass audio: tiny WebAudio synth — glassy find chime that climbs
// with the streak, dull misclick thud, hint shimmer, set-clear arpeggio.
// No audio files, created lazily on the first user gesture.

export class TideglassAudio {
  constructor() { this.ctx = null; this.muted = false; }
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }
  tone(freq, dur = 0.16, type = 'sine', gain = 0.16, delay = 0) {
    if (this.muted) return;
    this.ensure();
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }
  find(streak) {
    const base = 660 * Math.pow(1.059, Math.min(streak, 12));
    this.tone(base, 0.18, 'sine', 0.18);
    this.tone(base * 1.5, 0.24, 'triangle', 0.12, 0.06);
  }
  misclick() { this.tone(140, 0.2, 'square', 0.07); }
  hint() { this.tone(1180, 0.3, 'sine', 0.08); this.tone(1560, 0.34, 'sine', 0.06, 0.09); }
  clear() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.32, 'triangle', 0.15, i * 0.11)); }
  lose() { [392, 330, 262].forEach((f, i) => this.tone(f, 0.36, 'triangle', 0.13, i * 0.16)); }
}
