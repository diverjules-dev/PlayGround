/* FIREWORK-ER — synthesized sound effects (Web Audio, no external assets) */
(function () {
  'use strict';
  const FW = (window.FW = window.FW || {});

  const Sound = {
    ctx: null,
    master: null,
    noiseBuf: null,
    enabled: true,
    ready: false,
    _lastBoom: 0,
    _lastSpark: 0,

    init: function () {
      if (this.ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try {
        this.ctx = new AC();
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.knee.value = 18;
        comp.ratio.value = 7;
        comp.attack.value = 0.003;
        comp.release.value = 0.22;
        this.master = this.ctx.createGain();
        this.master.gain.value = this.enabled ? 0.55 : 0;
        this.master.connect(comp);
        comp.connect(this.ctx.destination);
        // White-noise buffer reused by every noisy effect.
        const len = Math.floor(this.ctx.sampleRate * 1.6);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        this.noiseBuf = buf;
        this.ready = true;
        return true;
      } catch (err) {
        this.ctx = null;
        return false;
      }
    },

    unlock: function () {
      if (!this.init()) return;
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(function () {});
    },

    setEnabled: function (on) {
      this.enabled = !!on;
      if (this.master && this.ctx) {
        const t = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(t);
        this.master.gain.setTargetAtTime(this.enabled ? 0.55 : 0, t, 0.03);
      }
    },

    _tone: function (type, f0, f1, dur, gain, delay, dest) {
      if (!this.ready || !this.enabled) return;
      const c = this.ctx;
      const t = c.currentTime + (delay || 0);
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(Math.max(20, f0), t);
      if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(dest || this.master);
      o.start(t);
      o.stop(t + dur + 0.03);
    },

    _noise: function (dur, gain, type, f0, f1, q, delay, attack) {
      if (!this.ready || !this.enabled) return;
      const c = this.ctx;
      const t = c.currentTime + (delay || 0);
      const src = c.createBufferSource();
      src.buffer = this.noiseBuf;
      src.loop = true;
      const flt = c.createBiquadFilter();
      flt.type = type || 'lowpass';
      flt.frequency.setValueAtTime(Math.max(30, f0), t);
      if (f1 && f1 !== f0) flt.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
      flt.Q.value = q || 0.8;
      const g = c.createGain();
      const a = attack || 0.008;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(flt);
      flt.connect(g);
      g.connect(this.master);
      src.start(t, Math.random() * 1.1);
      src.stop(t + dur + 0.04);
    },

    click: function () {
      this.unlock();
      this._tone('triangle', 720, 540, 0.055, 0.07);
    },

    hover: function () {
      this._tone('sine', 980, 1120, 0.028, 0.018);
    },

    launch: function () {
      this._noise(0.26, 0.09, 'bandpass', 650, 2400, 1.4, 0, 0.03);
      this._tone('sine', 760, 1500, 0.2, 0.035, 0);
    },

    boom: function (size, vol) {
      if (!this.ready || !this.enabled) return;
      const now = performance.now();
      if (now - this._lastBoom < 32) return;
      this._lastBoom = now;
      const s = Math.max(0.45, Math.min(1.9, size || 1));
      const v = vol === undefined ? 1 : vol;
      this._tone('sine', 148 - s * 22, 38, 0.34 + s * 0.16, 0.26 * v * Math.min(1.25, s));
      this._noise(0.42 + s * 0.2, 0.2 * v * Math.min(1.2, s), 'lowpass', 1700, 160, 0.7, 0, 0.006);
      this._noise(0.34, 0.07 * v, 'highpass', 2800, 4600, 0.8, 0.05 + s * 0.03, 0.01);
    },

    ambientBoom: function () {
      this.boom(1.0, 0.28);
    },

    crackle: function () {
      this._noise(0.22, 0.055, 'highpass', 3200, 5200, 0.7, 0, 0.01);
    },

    spark: function () {
      if (!this.ready || !this.enabled) return;
      const now = performance.now();
      if (now - this._lastSpark < 70) return;
      this._lastSpark = now;
      this._noise(0.06, 0.035, 'bandpass', 2200, 1600, 1.2, 0, 0.004);
    },

    pickup: function () {
      this._tone('sine', 660, 660, 0.09, 0.07, 0);
      this._tone('sine', 990, 990, 0.1, 0.065, 0.065);
      this._tone('triangle', 1320, 1320, 0.14, 0.05, 0.13);
    },

    rarePickup: function () {
      this.pickup();
      this._tone('sine', 1760, 1760, 0.2, 0.04, 0.2);
    },

    hurt: function () {
      this._tone('sawtooth', 230, 84, 0.22, 0.15, 0, null);
      this._noise(0.16, 0.12, 'lowpass', 900, 200, 0.8, 0, 0.004);
    },

    shieldBreak: function () {
      this._tone('square', 520, 120, 0.22, 0.07);
      this._noise(0.24, 0.1, 'highpass', 1800, 600, 0.9, 0, 0.004);
    },

    dash: function () {
      this._noise(0.2, 0.1, 'bandpass', 1900, 520, 1.2, 0, 0.03);
      this._tone('sine', 520, 880, 0.16, 0.05);
    },

    reload: function () {
      this._tone('square', 300, 260, 0.04, 0.04, 0);
      this._tone('square', 420, 520, 0.05, 0.04, 0.09);
    },

    equip: function () {
      this._tone('triangle', 520, 780, 0.09, 0.07, 0);
      this._tone('triangle', 780, 1040, 0.1, 0.055, 0.07);
    },

    deny: function () {
      this._tone('square', 150, 110, 0.14, 0.06);
      this._tone('square', 120, 96, 0.14, 0.05, 0.1);
    },

    achievement: function () {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      for (let i = 0; i < notes.length; i++) {
        this._tone('triangle', notes[i], notes[i], 0.26, 0.085, i * 0.095);
        this._tone('sine', notes[i] * 2, notes[i] * 2, 0.2, 0.025, i * 0.095);
      }
      this._noise(0.4, 0.04, 'highpass', 4200, 6000, 0.8, 0.16, 0.05);
    },

    codeSuccess: function () {
      const notes = [392, 523.25, 659.25, 783.99, 1046.5, 1318.5, 1568];
      for (let i = 0; i < notes.length; i++) {
        this._tone('triangle', notes[i], notes[i], 0.34, 0.09, i * 0.09);
        this._tone('sine', notes[i] * 0.5, notes[i] * 0.5, 0.3, 0.04, i * 0.09);
      }
      this._noise(0.6, 0.05, 'highpass', 3800, 6400, 0.8, 0.2, 0.08);
    },

    codeFail: function () {
      this._tone('sawtooth', 330, 300, 0.14, 0.07, 0);
      this._tone('sawtooth', 250, 230, 0.14, 0.07, 0.13);
      this._tone('sawtooth', 170, 120, 0.24, 0.07, 0.26);
    },

    wave: function () {
      this._tone('sawtooth', 196, 220, 0.32, 0.05, 0);
      this._tone('sawtooth', 293.66, 293.66, 0.36, 0.04, 0.14);
      this._tone('triangle', 392, 440, 0.4, 0.055, 0.28);
    },

    waveClear: function () {
      this._tone('triangle', 523.25, 523.25, 0.16, 0.07, 0);
      this._tone('triangle', 659.25, 659.25, 0.16, 0.07, 0.11);
      this._tone('triangle', 783.99, 1046.5, 0.3, 0.08, 0.22);
    },

    victory: function () {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5, 1568];
      for (let i = 0; i < notes.length; i++) {
        this._tone('triangle', notes[i], notes[i], 0.36, 0.085, i * 0.14);
        this._tone('sine', notes[i] / 2, notes[i] / 2, 0.34, 0.045, i * 0.14);
      }
    },

    gameover: function () {
      const notes = [392, 349.23, 293.66, 261.63, 196];
      for (let i = 0; i < notes.length; i++) {
        this._tone('sawtooth', notes[i], notes[i] * 0.94, 0.42, 0.05, i * 0.18);
        this._tone('triangle', notes[i] / 2, notes[i] / 2, 0.44, 0.06, i * 0.18);
      }
    }
  };

  FW.Sound = Sound;
})();
