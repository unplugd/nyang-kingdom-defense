(function (root) {
  'use strict';

  const hasBrowserAudio =
    typeof window !== 'undefined' &&
    typeof (window.AudioContext || window.webkitAudioContext) !== 'undefined';

  if (!hasBrowserAudio) {
    const noop = function () {};
    const stub = {
      bgmEnabled: true,
      sfxEnabled: true,
      unlocked: false,
      unlock: noop,
      playMeow: noop,
      playSfx: noop,
      startBGM: noop,
      stopBGM: noop,
      toggleBGM: function () {
        this.bgmEnabled = !this.bgmEnabled;
        return this.bgmEnabled;
      },
      toggleSFX: function () {
        this.sfxEnabled = !this.sfxEnabled;
        return this.sfxEnabled;
      }
    };
    if (typeof module !== 'undefined' && module.exports) {
      module.exports = stub;
    } else {
      root.NyangAudio = stub;
    }
    return;
  }

  const AudioCtx = window.AudioContext || window.webkitAudioContext;

  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  // Note constants (MIDI)
  const N = {
    REST: 0,
    B2: 47, C3: 48, D3: 50, E3: 52, Fs3: 54, G3: 55, A3: 57, B3: 59,
    C4: 60, D4: 62, E4: 64, Fs4: 66, G4: 67, A4: 69, B4: 71,
    C5: 72, D5: 74, E5: 76, Fs5: 78, G5: 79, A5: 81, B5: 83,
    C6: 84
  };

  // 16-bar 3/4 waltz (each bar = 6 eighth-note steps -> 96 steps total), G major pastoral village theme (original composition)
  const BARS = [
    // Bar 1: G
    { bass: N.G3, arp: [N.G3, N.B3, N.D4, N.G4, N.D4, N.B3], lead: [N.D5, 0, N.B4, N.G4, N.A4, N.B4] },
    // Bar 2: D/F#
    { bass: N.Fs3, arp: [N.Fs3, N.A3, N.D4, N.Fs4, N.D4, N.A3], lead: [N.A4, 0, 0, N.Fs4, 0, N.D4] },
    // Bar 3: Em
    { bass: N.E3, arp: [N.E3, N.G3, N.B3, N.E4, N.B3, N.G3], lead: [N.G4, 0, N.A4, N.B4, N.E5, N.D5] },
    // Bar 4: Bm
    { bass: N.B2, arp: [N.B3, N.D4, N.Fs4, N.B4, N.Fs4, N.D4], lead: [N.B4, 0, 0, 0, N.Fs4, N.G4] },
    // Bar 5: C
    { bass: N.C3, arp: [N.C4, N.E4, N.G4, N.C5, N.G4, N.E4], lead: [N.E5, 0, N.D5, N.C5, N.B4, N.C5] },
    // Bar 6: G/B
    { bass: N.B2, arp: [N.B3, N.D4, N.G4, N.B4, N.G4, N.D4], lead: [N.D5, 0, 0, N.B4, 0, N.G4] },
    // Bar 7: Am7
    { bass: N.A3, arp: [N.A3, N.C4, N.E4, N.G4, N.E4, N.C4], lead: [N.A4, 0, N.B4, N.C5, N.B4, N.A4] },
    // Bar 8: D7
    { bass: N.D3, arp: [N.D4, N.Fs4, N.A4, N.C5, N.A4, N.Fs4], lead: [N.A4, 0, 0, 0, 0, 0] },

    // Bar 9: G
    { bass: N.G3, arp: [N.G3, N.B3, N.D4, N.G4, N.D4, N.B3], lead: [N.D5, 0, N.E5, N.G5, N.Fs5, N.D5] },
    // Bar 10: D/F#
    { bass: N.Fs3, arp: [N.Fs3, N.A3, N.D4, N.Fs4, N.D4, N.A3], lead: [N.D5, 0, N.A4, N.Fs4, 0, N.A4] },
    // Bar 11: Em
    { bass: N.E3, arp: [N.E3, N.G3, N.B3, N.E4, N.B3, N.G3], lead: [N.B4, 0, N.E5, N.D5, N.B4, N.G4] },
    // Bar 12: C
    { bass: N.C3, arp: [N.C4, N.E4, N.G4, N.C5, N.G4, N.E4], lead: [N.C5, 0, 0, N.E4, N.G4, N.C5] },
    // Bar 13: G/D
    { bass: N.D3, arp: [N.D4, N.G4, N.B4, N.D5, N.B4, N.G4], lead: [N.B4, 0, N.D5, N.G5, N.D5, N.B4] },
    // Bar 14: D7
    { bass: N.D3, arp: [N.D4, N.Fs4, N.A4, N.C5, N.A4, N.Fs4], lead: [N.A4, 0, N.B4, N.C5, N.B4, N.A4] },
    // Bar 15: C -> D
    { bass: N.C3, arp: [N.C4, N.E4, N.G4, N.D4, N.Fs4, N.A4], lead: [N.G4, 0, N.A4, N.Fs4, 0, N.A4] },
    // Bar 16: G
    { bass: N.G3, arp: [N.G3, N.B3, N.D4, N.G4, N.D4, N.B3], lead: [N.G4, 0, 0, 0, 0, 0] }
  ];

  const STEP_SEC = 60 / 112 / 2; // 112 BPM, eighth note

  const NyangAudio = {
    ctx: null,
    masterGain: null,
    bgmGain: null,
    sfxGain: null,
    noiseBuf: null,

    bgmEnabled: true,
    sfxEnabled: true,
    unlocked: false,

    bgmTimer: null,
    nextNoteTime: 0,
    currentStep: 0,
    lastMeowTime: 0,

    _ensureCtx() {
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 1.0;
        this.masterGain.connect(this.ctx.destination);

        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = this.bgmEnabled ? 0.18 : 0;
        this.bgmGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.sfxEnabled ? 0.28 : 0;
        this.sfxGain.connect(this.masterGain);

        // Pre-bake 0.5s white noise buffer
        const len = Math.floor(this.ctx.sampleRate * 0.5);
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      }
      return this.ctx;
    },

    unlock() {
      try {
        const ctx = this._ensureCtx();
        if (ctx.state === 'suspended') {
          ctx.resume();
        }
        this.unlocked = true;
        if (this.bgmEnabled && !this.bgmTimer) {
          this.startBGM();
        }
      } catch (_) {}
    },

    toggleBGM() {
      this.bgmEnabled = !this.bgmEnabled;
      if (this.bgmGain && this.ctx) {
        this.bgmGain.gain.setTargetAtTime(this.bgmEnabled ? 0.18 : 0, this.ctx.currentTime, 0.04);
      }
      if (this.bgmEnabled && this.unlocked && !this.bgmTimer) {
        this.startBGM();
      } else if (!this.bgmEnabled && this.bgmTimer) {
        this.stopBGM();
      }
      return this.bgmEnabled;
    },

    toggleSFX() {
      this.sfxEnabled = !this.sfxEnabled;
      if (this.sfxGain && this.ctx) {
        this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? 0.28 : 0, this.ctx.currentTime, 0.03);
      }
      return this.sfxEnabled;
    },

    playMeow(towerType, level) {
      if (!this.sfxEnabled || !this.unlocked || !this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      if (now - this.lastMeowTime < 0.11) return;
      this.lastMeowTime = now;

      const baseMap = {
        fire: 560,
        ice: 660,
        bomb: 430,
        knight: 500
      };
      const lv = level || 1;
      const jitter = 0.9 + Math.random() * 0.2;
      const f0 = (baseMap[towerType] || 540) * jitter * (1 + (lv - 1) * 0.04);
      const dur = towerType === 'bomb' ? 0.18 : 0.15;

      // Dual oscillator source for rich vowel synthesis
      const osc1 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';

      osc1.frequency.setValueAtTime(f0, now);
      osc1.frequency.exponentialRampToValueAtTime(f0 * 1.34, now + 0.045);
      osc1.frequency.exponentialRampToValueAtTime(f0 * 0.84, now + dur);

      osc2.frequency.setValueAtTime(f0 * 2, now);
      osc2.frequency.exponentialRampToValueAtTime(f0 * 2 * 1.32, now + 0.045);
      osc2.frequency.exponentialRampToValueAtTime(f0 * 2 * 0.84, now + dur);

      const mix1 = ctx.createGain();
      mix1.gain.value = 0.7;
      const mix2 = ctx.createGain();
      mix2.gain.value = lv >= 3 ? 0.32 : 0.2;

      // Parallel formant filters: "ny-a-o-ng"
      const f1 = ctx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.Q.value = 4.2;
      f1.frequency.setValueAtTime(640, now);
      f1.frequency.exponentialRampToValueAtTime(1060, now + 0.05);
      f1.frequency.exponentialRampToValueAtTime(520, now + dur);

      const f2 = ctx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.Q.value = 5.5;
      f2.frequency.setValueAtTime(1750, now);
      f2.frequency.exponentialRampToValueAtTime(2350, now + 0.05);
      f2.frequency.exponentialRampToValueAtTime(1420, now + dur);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.65, now + 0.02);
      env.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc1.connect(mix1);
      osc2.connect(mix2);
      mix1.connect(f1);
      mix1.connect(f2);
      mix2.connect(f1);
      mix2.connect(f2);
      f1.connect(env);
      f2.connect(env);
      env.connect(this.sfxGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + dur + 0.02);
      osc2.stop(now + dur + 0.02);
    },

    _playTone(freqStart, freqEnd, dur, type, vol, delay) {
      const ctx = this.ctx;
      const t = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freqStart, t);
      if (freqEnd && freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + dur);
      }
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(vol || 0.3, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    },

    _playNoise(dur, filterType, filterFreq, vol, delay) {
      if (!this.noiseBuf) return;
      const ctx = this.ctx;
      const t = ctx.currentTime + (delay || 0);
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const flt = ctx.createBiquadFilter();
      flt.type = filterType || 'lowpass';
      flt.frequency.setValueAtTime(filterFreq || 800, t);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol || 0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      src.connect(flt);
      flt.connect(gain);
      gain.connect(this.sfxGain);
      src.start(t);
      src.stop(t + dur + 0.02);
    },

    playSfx(type) {
      if (!this.sfxEnabled || !this.unlocked || !this.ctx) return;

      switch (type) {
        case 'fire':
          this._playTone(260, 95, 0.11, 'triangle', 0.25, 0);
          this._playNoise(0.11, 'lowpass', 950, 0.22, 0);
          break;
        case 'ice':
          this._playTone(1320, 1560, 0.08, 'sine', 0.18, 0);
          this._playTone(1980, 2240, 0.09, 'triangle', 0.14, 0.03);
          break;
        case 'bomb':
          this._playTone(110, 30, 0.25, 'sine', 0.48, 0);
          this._playNoise(0.24, 'lowpass', 620, 0.42, 0);
          break;
        case 'build':
          this._playTone(523, 523, 0.10, 'triangle', 0.26, 0);
          this._playTone(659, 659, 0.10, 'triangle', 0.26, 0.06);
          this._playTone(784, 784, 0.14, 'triangle', 0.28, 0.12);
          break;
        case 'upgrade':
          this._playTone(523, 523, 0.09, 'triangle', 0.24, 0);
          this._playTone(659, 659, 0.09, 'triangle', 0.24, 0.05);
          this._playTone(784, 784, 0.09, 'triangle', 0.24, 0.10);
          this._playTone(1046, 1046, 0.20, 'sine', 0.30, 0.15);
          break;
        case 'sell':
          this._playTone(988, 988, 0.07, 'sine', 0.22, 0);
          this._playTone(1318, 1318, 0.12, 'sine', 0.24, 0.06);
          break;
        case 'meteor':
          this._playTone(720, 140, 0.26, 'sawtooth', 0.22, 0);
          this._playTone(120, 28, 0.32, 'sine', 0.50, 0.18);
          this._playNoise(0.32, 'lowpass', 720, 0.45, 0.18);
          break;
        case 'wave':
          this._playTone(392, 392, 0.14, 'triangle', 0.28, 0);
          this._playTone(523, 523, 0.26, 'triangle', 0.32, 0.12);
          break;
        case 'boss':
          this._playTone(196, 185, 0.26, 'sawtooth', 0.28, 0);
          this._playTone(147, 130, 0.42, 'sawtooth', 0.30, 0.22);
          break;
        case 'reinforce':
          this._playTone(523, 523, 0.08, 'triangle', 0.26, 0);
          this._playTone(659, 659, 0.08, 'triangle', 0.26, 0.07);
          this._playTone(784, 784, 0.14, 'triangle', 0.28, 0.14);
          this.playMeow('knight', 2);
          break;
        case 'hurt':
          this._playTone(190, 110, 0.18, 'sawtooth', 0.25, 0);
          break;
        case 'win':
          [523, 659, 784, 1046].forEach((f, idx) => {
            this._playTone(f, f, 0.22, 'triangle', 0.30, idx * 0.11);
          });
          break;
        case 'lose':
          [392, 349, 311, 261].forEach((f, idx) => {
            this._playTone(f, f, 0.24, 'sawtooth', 0.22, idx * 0.14);
          });
          break;
      }
    },

    _scheduleOcarinaNote(midi, time, durSteps) {
      const ctx = this.ctx;
      const dur = durSteps * STEP_SEC;
      const freq = midiToFreq(midi);

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);

      const sub = ctx.createOscillator();
      sub.type = 'triangle';
      sub.frequency.setValueAtTime(freq, time);
      const subGain = ctx.createGain();
      subGain.gain.value = 0.18;

      // Gentle flute vibrato
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(5.2, time);
      const lfoDepth = ctx.createGain();
      lfoDepth.gain.setValueAtTime(0, time);
      lfoDepth.gain.linearRampToValueAtTime(4.2, time + Math.min(0.16, dur * 0.5));
      lfo.connect(lfoDepth);
      lfoDepth.connect(osc.frequency);
      lfoDepth.connect(sub.frequency);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, time);
      env.gain.linearRampToValueAtTime(0.55, time + 0.035);
      env.gain.setValueAtTime(0.46, time + Math.max(0.04, dur - 0.05));
      env.gain.exponentialRampToValueAtTime(0.001, time + dur + 0.03);

      osc.connect(env);
      sub.connect(subGain);
      subGain.connect(env);
      env.connect(this.bgmGain);

      osc.start(time);
      sub.start(time);
      lfo.start(time);
      osc.stop(time + dur + 0.05);
      sub.stop(time + dur + 0.05);
      lfo.stop(time + dur + 0.05);
    },

    _scheduleHarpNote(midi, time) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(midiToFreq(midi), time);

      const flt = ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(1900, time);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, time);
      env.gain.linearRampToValueAtTime(0.24, time + 0.01);
      env.gain.exponentialRampToValueAtTime(0.001, time + 0.36);

      osc.connect(flt);
      flt.connect(env);
      env.connect(this.bgmGain);
      osc.start(time);
      osc.stop(time + 0.38);
    },

    _scheduleBassNote(midi, time) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(midiToFreq(midi), time);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, time);
      env.gain.linearRampToValueAtTime(0.36, time + 0.03);
      env.gain.exponentialRampToValueAtTime(0.001, time + STEP_SEC * 5.2);

      osc.connect(env);
      env.connect(this.bgmGain);
      osc.start(time);
      osc.stop(time + STEP_SEC * 5.4);
    },

    _stepBGM(stepIdx, time) {
      const totalSteps = BARS.length * 6;
      const s = stepIdx % totalSteps;
      const barIdx = Math.floor(s / 6);
      const subIdx = s % 6;
      const bar = BARS[barIdx];

      if (subIdx === 0 && bar.bass) {
        this._scheduleBassNote(bar.bass, time);
      }

      if (bar.arp[subIdx]) {
        this._scheduleHarpNote(bar.arp[subIdx], time);
      }

      const leadNote = bar.lead[subIdx];
      if (leadNote) {
        // Count held eighth-note steps until next non-zero lead note
        let durSteps = 1;
        for (let k = 1; k < 6; k++) {
          const nextAbs = (s + k) % totalSteps;
          const nb = BARS[Math.floor(nextAbs / 6)];
          const ns = nextAbs % 6;
          if (nb.lead[ns] !== 0) break;
          durSteps++;
          if (ns === 0 && k > 1) break; // stop softly across barlines if needed
        }
        this._scheduleOcarinaNote(leadNote, time, Math.max(1, durSteps - 0.15));
      }
    },

    startBGM() {
      if (!this.bgmEnabled || !this.unlocked || !this.ctx) return;
      if (this.bgmTimer) return;
      this.nextNoteTime = this.ctx.currentTime + 0.05;
      this.bgmTimer = setInterval(() => {
        if (!this.ctx || !this.bgmEnabled) return;
        while (this.nextNoteTime < this.ctx.currentTime + 0.18) {
          this._stepBGM(this.currentStep, this.nextNoteTime);
          this.nextNoteTime += STEP_SEC;
          this.currentStep = (this.currentStep + 1) % (BARS.length * 6);
        }
      }, 55);
    },

    stopBGM() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = NyangAudio;
  } else {
    root.NyangAudio = NyangAudio;
  }
})(typeof window !== 'undefined' ? window : globalThis);
