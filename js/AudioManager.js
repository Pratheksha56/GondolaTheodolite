/**
 * Phase 20: Procedural Web Audio Manager.
 * Synthesizes alpine wind ambience, laser pulse, mirror rotation clicks,
 * target lock chimes, level completion fanfare, and blocked/error sounds.
 * Respects Settings toggles for SFX and Ambient Music.
 */
class AudioManager {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.musicEnabled = true;
    this.volume = 1.0;
    this.ambienceGain = null;
    this.ambienceStarted = false;
  }

  /**
   * Ensure AudioContext exists and is resumed after a user gesture.
   */
  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    if (!this.ambienceStarted && this.musicEnabled) {
      this._startAmbience();
    }
  }

  applySettings(settings) {
    if (typeof settings.sfx === "boolean") {
      this.sfxEnabled = settings.sfx;
    }
    if (typeof settings.volume === "number") {
      this.volume = Math.max(0, Math.min(1, settings.volume));
    }
    if (typeof settings.music === "boolean") {
      this.musicEnabled = settings.music;
    }
    if (this.ambienceGain && this.ctx) {
      this.ambienceGain.gain.setTargetAtTime(
        this.musicEnabled ? 0.045 * this.volume : 0,
        this.ctx.currentTime,
        0.15
      );
    } else if (this.musicEnabled && this.ctx && !this.ambienceStarted) {
      this._startAmbience();
    }
  }

  _startAmbience() {
    if (!this.ctx || this.ambienceStarted) return;
    this.ambienceStarted = true;

    // Soft filtered pink/white noise simulating high-altitude alpine wind
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 340;

    this.ambienceGain = this.ctx.createGain();
    this.ambienceGain.gain.value = this.musicEnabled ? 0.045 : 0;

    noise.connect(filter);
    filter.connect(this.ambienceGain);
    this.ambienceGain.connect(this.ctx.destination);
    noise.start();
  }

  playMirrorSwitch() {
    if (!this.sfxEnabled || !this.ctx) return;
    this._playTone({ freq: 520, endFreq: 760, duration: 0.07, type: "triangle", volume: 0.1 });
  }

  playLaserPulse() {
    if (!this.sfxEnabled || !this.ctx) return;
    this._playTone({ freq: 880, endFreq: 420, duration: 0.11, type: "sine", volume: 0.07 });
  }

  playTargetLock() {
    if (!this.sfxEnabled || !this.ctx) return;
    this._playTone({ freq: 523.25, duration: 0.12, type: "sine", volume: 0.11 });
    window.setTimeout(
      () => this._playTone({ freq: 659.25, duration: 0.14, type: "sine", volume: 0.11 }),
      70
    );
    window.setTimeout(
      () => this._playTone({ freq: 783.99, duration: 0.22, type: "triangle", volume: 0.12 }),
      140
    );
  }

  playLevelComplete() {
    if (!this.sfxEnabled || !this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      window.setTimeout(
        () => this._playTone({ freq, duration: 0.26, type: "triangle", volume: 0.12 }),
        i * 95
      );
    });
  }

  playBlockedError() {
    if (!this.sfxEnabled || !this.ctx) return;
    this._playTone({ freq: 190, endFreq: 130, duration: 0.16, type: "sawtooth", volume: 0.08 });
  }

  _playTone({ freq, endFreq = null, duration = 0.12, type = "sine", volume = 0.1 }) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(Math.max(0.0001, volume * this.volume), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }
}
