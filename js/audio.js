/* ============================================================================
   MeloPuf — Web Audio Synthesizer
   Zero external audio dependencies: cozy marimba pops, plops, combos & fanfare
   ============================================================================ */
(function (global) {
  'use strict';

  // Cozy C-major pentatonic / Lydian progression for ascending merge chimes
  const MERGE_NOTES = [
    261.63, // C4
    293.66, // D4
    329.63, // E4
    392.00, // G4
    440.00, // A4
    523.25, // C5
    587.33, // D5
    659.25, // E5
    783.99, // G5
    880.00, // A5
    1046.50 // C6
  ];

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.lastBumpTime = 0;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
      } catch (e) {
        this.ctx = null;
      }
    }

    setMuted(muted) {
      this.muted = !!muted;
    }

    vibrate(pattern) {
      if (this.muted) return;
      // Native Capacitor Haptics on Android & iOS apps (Taptic Engine / crisp Android haptics)
      const cap = global.Capacitor;
      if (cap && cap.Plugins && cap.Plugins.Haptics) {
        try {
          const isHeavy = Array.isArray(pattern) || (typeof pattern === 'number' && pattern >= 20);
          cap.Plugins.Haptics.impact({ style: isHeavy ? 'MEDIUM' : 'LIGHT' });
          return;
        } catch (e) {}
      }
      if (navigator && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(pattern);
        } catch (e) {}
      }
    }

    playDrop() {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(165, now + 0.09);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
      this.vibrate(8);
    }

    playBump(intensity) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      if (now - this.lastBumpTime < 0.055) return;
      this.lastBumpTime = now;

      const vol = Math.min(0.12, Math.max(0.015, intensity * 0.08));
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const baseFreq = 135 + Math.random() * 45;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.065);

      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.075);
    }

    playMerge(tier, combo) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      const noteIdx = Math.min(MERGE_NOTES.length - 1, Math.max(0, tier));
      const comboShift = Math.pow(1.06, Math.min(combo - 1, 6));
      const freq = MERGE_NOTES[noteIdx] * comboShift;

      // Primary bubble-marimba pop
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 0.84, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.04, now + 0.045);
      osc.frequency.exponentialRampToValueAtTime(freq, now + 0.16);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.29);

      // Soft sparkle harmonic overtone
      const over = this.ctx.createOscillator();
      const overGain = this.ctx.createGain();
      over.type = 'triangle';
      over.frequency.setValueAtTime(freq * 2, now);
      overGain.gain.setValueAtTime(0.001, now);
      overGain.gain.linearRampToValueAtTime(0.08, now + 0.01);
      overGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      over.connect(overGain);
      overGain.connect(this.ctx.destination);
      over.start(now);
      over.stop(now + 0.15);

      if (combo >= 2 || tier >= 7) {
        this.vibrate([14, 24, 18]);
      } else {
        this.vibrate(14);
      }
    }

    playCelebration() {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        const t = now + idx * 0.075;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.36);
      });
      this.vibrate([25, 35, 35]);
    }

    playSwap() {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      [420, 560].forEach((f, i) => {
        const t = now + i * 0.055;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.1);
      });
    }

    playShake() {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      [190, 230, 175, 250].forEach((f, i) => {
        const t = now + i * 0.055;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 0.65, t + 0.05);
        gain.gain.setValueAtTime(0.11, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.065);
      });
      this.vibrate([18, 25, 18]);
    }

    playWarningTick() {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      gain.gain.setValueAtTime(0.075, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    }

    playGameOver() {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [392.0, 349.23, 311.13, 261.63];
      notes.forEach((f, idx) => {
        const t = now + idx * 0.12;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.14, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.28);
      });
      this.vibrate([40, 40, 80]);
    }
  }

  global.MeloAudio = new SoundEngine();
})(window);
