export type SoundtrackAct = 'prologue' | 'act1' | 'act2';

interface ActThemeConfig {
  title: string;
  stepMs: number;
  bassNotes: number[];
  leadNotes: number[];
  harmonyNotes: number[];
  bellNotes: number[];
  padNotes: number[];
  bassWave: OscillatorType;
  leadWave: OscillatorType;
  harmonyWave: OscillatorType;
  leadGain: number;
  harmonyGain: number;
  bassGain: number;
  bellGain: number;
  padGain: number;
  leadCutoff: number;
  hasFrameDrum?: boolean;
  hasHarpsichord?: boolean;
  hasShaker?: boolean;
}

const ACT_THEMES: Record<SoundtrackAct, ActThemeConfig> = {
  // Prologue — "Valenport's Last Watch": somber cathedral bells, bowed cello & gentle harp
  prologue: {
    title: "Valenport's Last Watch",
    stepMs: 310,
    bassNotes: [146.83, 0, 146.83, 0, 130.81, 0, 130.81, 0, 164.81, 0, 164.81, 0, 123.47, 0, 130.81, 0],
    leadNotes: [293.66, 0, 349.23, 0, 440.0, 0, 329.63, 0, 293.66, 0, 261.63, 0, 220.0, 0, 246.94, 0],
    harmonyNotes: [220.0, 0, 261.63, 0, 329.63, 0, 246.94, 0, 220.0, 0, 196.0, 0, 174.61, 0, 196.0, 0],
    bellNotes: [587.33, 0, 0, 0, 659.25, 0, 0, 0, 523.25, 0, 0, 0, 440.0, 0, 0, 0],
    padNotes: [220.0, 0, 0, 0, 0, 0, 0, 0, 196.0, 0, 0, 0, 0, 0, 0, 0],
    bassWave: 'sawtooth',
    leadWave: 'triangle',
    harmonyWave: 'sine',
    leadGain: 0.14,
    harmonyGain: 0.08,
    bassGain: 0.15,
    bellGain: 0.11,
    padGain: 0.08,
    leadCutoff: 1900,
    hasHarpsichord: true,
  },
  // Act I (Pelagos & Valenport) — "Tides of Valenport": heroic nautical strings, harpsichord & pelagic chimes
  act1: {
    title: 'Tides of Valenport',
    stepMs: 280,
    bassNotes: [146.83, 0, 220.0, 0, 130.81, 0, 196.0, 0, 174.61, 0, 261.63, 0, 164.81, 0, 196.0, 0],
    leadNotes: [293.66, 349.23, 440.0, 587.33, 523.25, 440.0, 392.0, 440.0, 349.23, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0],
    harmonyNotes: [220.0, 0, 293.66, 0, 261.63, 0, 329.63, 0, 261.63, 0, 349.23, 0, 246.94, 0, 293.66, 0],
    bellNotes: [0, 0, 587.33, 0, 0, 0, 523.25, 0, 0, 0, 698.46, 0, 0, 0, 659.25, 0],
    padNotes: [293.66, 0, 0, 0, 261.63, 0, 0, 0, 349.23, 0, 0, 0, 329.63, 0, 0, 0],
    bassWave: 'triangle',
    leadWave: 'triangle',
    harmonyWave: 'triangle',
    leadGain: 0.15,
    harmonyGain: 0.085,
    bassGain: 0.18,
    bellGain: 0.1,
    padGain: 0.085,
    leadCutoff: 2600,
    hasHarpsichord: true,
  },
  // Act II (Terravora Canyons) — "Sunforge Brass & Sands": rhythmic desert drums, warm brass & oud plucks
  act2: {
    title: 'Sunforge Brass & Sands',
    stepMs: 245,
    bassNotes: [164.81, 0, 164.81, 174.61, 164.81, 0, 146.83, 0, 196.0, 0, 174.61, 0, 164.81, 0, 146.83, 164.81],
    leadNotes: [329.63, 349.23, 415.3, 440.0, 0, 415.3, 349.23, 329.63, 293.66, 329.63, 349.23, 415.3, 349.23, 329.63, 246.94, 0],
    harmonyNotes: [246.94, 0, 0, 261.63, 246.94, 0, 220.0, 0, 293.66, 0, 261.63, 0, 246.94, 0, 196.0, 0],
    bellNotes: [659.25, 0, 0, 830.61, 0, 0, 698.46, 0, 0, 587.33, 0, 0, 659.25, 0, 0, 0],
    padNotes: [164.81, 0, 0, 0, 0, 0, 0, 0, 174.61, 0, 0, 0, 0, 0, 0, 0],
    bassWave: 'sawtooth',
    leadWave: 'sawtooth',
    harmonyWave: 'triangle',
    leadGain: 0.125,
    harmonyGain: 0.085,
    bassGain: 0.15,
    bellGain: 0.095,
    padGain: 0.075,
    leadCutoff: 1650,
    hasFrameDrum: true,
    hasShaker: true,
  },
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicMasterGain: GainNode | null = null;
  private musicCompressor: DynamicsCompressorNode | null = null;
  private musicTimer: number | null = null;
  private stepIdx = 0;
  private activeTrack: SoundtrackAct = 'prologue';
  private bossTension = false;

  public enabled = true;
  public musicEnabled = true;

  private ensureAudioGraph(ctx: AudioContext) {
    if (!this.musicMasterGain || !this.musicCompressor) {
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-16, ctx.currentTime);
      comp.knee.setValueAtTime(14, ctx.currentTime);
      comp.ratio.setValueAtTime(4, ctx.currentTime);
      comp.attack.setValueAtTime(0.012, ctx.currentTime);
      comp.release.setValueAtTime(0.2, ctx.currentTime);

      const master = ctx.createGain();
      master.gain.setValueAtTime(this.musicEnabled ? 0.62 : 0.0001, ctx.currentTime);

      master.connect(comp);
      comp.connect(ctx.destination);
      this.musicMasterGain = master;
      this.musicCompressor = comp;
    }
  }

  private ensureCtx(): AudioContext | null {
    if ((!this.enabled && !this.musicEnabled) || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx) {
      this.ensureAudioGraph(this.ctx);
      if (this.ctx.state === 'suspended') {
        this.ctx
          .resume()
          .then(() => {
            if (this.musicEnabled && this.musicTimer === null) {
              this.startMusicLoop();
            }
          })
          .catch(() => {});
      }
    }
    return this.ctx;
  }

  public unlockAudio() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    if (this.musicEnabled && ctx.state === 'running' && this.musicTimer === null) {
      this.startMusicLoop();
    }
  }

  public getTrackTitle(): string {
    return this.bossTension
      ? `${ACT_THEMES[this.activeTrack].title} (Boss)`
      : ACT_THEMES[this.activeTrack].title;
  }

  public setSoundtrack(track: SoundtrackAct, isBoss = false) {
    const trackChanged = this.activeTrack !== track;
    const bossChanged = this.bossTension !== isBoss;
    this.activeTrack = track;
    this.bossTension = isBoss;
    if (trackChanged || bossChanged) {
      if (trackChanged) this.stepIdx = 0;
      if (this.musicTimer !== null) {
        window.clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }
    if (this.musicEnabled && this.ctx && this.ctx.state === 'running' && this.musicTimer === null) {
      this.startMusicLoop();
    }
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (this.ctx && this.musicMasterGain) {
      this.musicMasterGain.gain.setTargetAtTime(
        enabled ? 0.62 : 0.0001,
        this.ctx.currentTime,
        0.04
      );
    }
    if (!enabled) {
      this.stopMusic();
    } else {
      const ctx = this.ensureCtx();
      if (ctx && ctx.state === 'running') {
        this.startMusicLoop();
      }
    }
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private startMusicLoop() {
    if (this.musicTimer !== null || !this.musicEnabled || !this.ctx) return;
    const cfg = ACT_THEMES[this.activeTrack];
    const interval = this.bossTension ? Math.max(185, Math.round(cfg.stepMs * 0.86)) : cfg.stepMs;
    if (this.ctx.state === 'running') {
      this.playMusicStep();
    }
    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      this.playMusicStep();
    }, interval);
  }

  private playMusicStep() {
    const ctx = this.ctx;
    if (!ctx || !this.musicEnabled || !this.musicMasterGain) return;
    const cfg = ACT_THEMES[this.activeTrack];
    const now = ctx.currentTime;
    const len = cfg.bassNotes.length;
    const idx = this.stepIdx % len;
    this.stepIdx = (this.stepIdx + 1) % 4096;

    const bassFreq = cfg.bassNotes[idx];
    const leadFreq = cfg.leadNotes[idx % cfg.leadNotes.length];
    const harmonyFreq = cfg.harmonyNotes[idx % cfg.harmonyNotes.length];
    const bellFreq = cfg.bellNotes[idx % cfg.bellNotes.length];
    const padFreq = cfg.padNotes[idx % cfg.padNotes.length];
    const stepSec = (this.bossTension ? cfg.stepMs * 0.86 : cfg.stepMs) * 0.001;

    // Warm cello/contrabass pulse
    if (bassFreq > 0) {
      this.scheduleMusicTone(ctx, bassFreq, now, stepSec * 2.1, cfg.bassWave, cfg.bassGain, 680, 0.025);
      this.scheduleMusicTone(
        ctx,
        bassFreq * 1.5,
        now,
        stepSec * 1.5,
        'triangle',
        cfg.bassGain * 0.34,
        1150,
        0.02
      );
    }

    // Lead voice (strings/brass/oud)
    if (leadFreq > 0) {
      this.scheduleMusicTone(ctx, leadFreq, now, stepSec * 1.75, cfg.leadWave, cfg.leadGain, cfg.leadCutoff, 0.018);
      if (cfg.hasHarpsichord) {
        // Crisp plucked harpsichord transient
        this.scheduleMusicTone(ctx, leadFreq * 2, now, stepSec * 0.45, 'triangle', cfg.leadGain * 0.25, 3200, 0.004);
      }
    }

    // Warm inner string/horn harmony
    if (harmonyFreq > 0) {
      this.scheduleMusicTone(ctx, harmonyFreq, now + 0.01, stepSec * 2.4, cfg.harmonyWave, cfg.harmonyGain, 1500, 0.055);
    }

    // Bell / pelagic chime harmonic sparkle
    if (bellFreq > 0) {
      this.scheduleMusicTone(ctx, bellFreq, now + 0.015, stepSec * 2.9, 'sine', cfg.bellGain, 4200, 0.01);
      this.scheduleMusicTone(ctx, bellFreq * 2, now + 0.015, stepSec * 1.6, 'sine', cfg.bellGain * 0.24, 5400, 0.008);
    }

    // Sustained orchestral pad swell
    if (padFreq > 0) {
      this.scheduleMusicTone(ctx, padFreq, now, stepSec * 6.5, 'sine', cfg.padGain, 980, 0.22);
    }

    // Terravora desert frame drum
    if (cfg.hasFrameDrum && (idx % 4 === 0 || idx % 8 === 3 || idx % 8 === 6)) {
      this.scheduleFrameDrum(ctx, now, idx % 4 === 0 ? 0.22 : 0.13);
    }
    if (cfg.hasShaker && idx % 2 === 1) {
      this.scheduleNoiseBurst(ctx, now, 0.038, 4200, 0.032, this.musicMasterGain);
    }

    // Boss battle motif: driving timpani & urgent low brass fifth
    if (this.bossTension) {
      if (idx % 4 === 0 || idx % 8 === 6) {
        this.scheduleFrameDrum(ctx, now, idx % 4 === 0 ? 0.24 : 0.16, 118, 46);
      }
      if (idx % 2 === 0 && bassFreq > 0) {
        this.scheduleMusicTone(ctx, bassFreq * 1.498, now + 0.015, stepSec * 0.9, 'sawtooth', 0.075, 980, 0.015);
      }
    }
  }

  private scheduleMusicTone(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    durationSec: number,
    wave: OscillatorType,
    peakGain: number,
    cutoffHz: number,
    attackSec = 0.02
  ) {
    if (!this.musicMasterGain) return;
    try {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, startTime);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoffHz, startTime);

      const dur = Math.max(0.09, durationSec);
      const atk = Math.min(attackSec, dur * 0.42);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + atk);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicMasterGain);
      osc.start(startTime);
      osc.stop(startTime + dur + 0.03);
    } catch {
      // ignore audio scheduling failure
    }
  }

  private scheduleFrameDrum(
    ctx: AudioContext,
    startTime: number,
    peakGain: number,
    startHz = 148,
    endHz = 58
  ) {
    if (!this.musicMasterGain) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startHz, startTime);
      osc.frequency.exponentialRampToValueAtTime(endHz, startTime + 0.14);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.19);
      osc.connect(gain);
      gain.connect(this.musicMasterGain);
      osc.start(startTime);
      osc.stop(startTime + 0.21);
    } catch {
      // ignore
    }
  }

  private scheduleNoiseBurst(
    ctx: AudioContext,
    startTime: number,
    durationSec: number,
    filterHz: number,
    peakGain: number,
    dest: AudioNode
  ) {
    try {
      const sampleCount = Math.max(128, Math.floor(ctx.sampleRate * durationSec));
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterHz, startTime);
      filter.Q.setValueAtTime(1.1, startTime);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(peakGain, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      src.start(startTime);
    } catch {
      // ignore
    }
  }

  // Steel blade impact with crisp metallic ring on crits
  public playHit(isCrit = false) {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Body thud
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isCrit ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(isCrit ? 480 : 260, now);
    osc.frequency.exponentialRampToValueAtTime(isCrit ? 110 : 78, now + 0.095);
    gain.gain.setValueAtTime(isCrit ? 0.16 : 0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.115);

    // Metallic blade clash noise
    this.scheduleNoiseBurst(ctx, now, isCrit ? 0.09 : 0.055, isCrit ? 3200 : 2100, isCrit ? 0.11 : 0.055, ctx.destination);

    if (isCrit) {
      const ring = ctx.createOscillator();
      const ringGain = ctx.createGain();
      ring.type = 'sine';
      ring.frequency.setValueAtTime(1180, now);
      ring.frequency.exponentialRampToValueAtTime(890, now + 0.14);
      ringGain.gain.setValueAtTime(0.075, now);
      ringGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      ring.connect(ringGain);
      ringGain.connect(ctx.destination);
      ring.start(now);
      ring.stop(now + 0.16);
    }
  }

  public playSkill(type: 'swordsman' | 'mage' | 'light' | 'sword' | 'staff' | 'dual' = 'mage') {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const isSword = type === 'swordsman' || type === 'sword';
    const isLight = type === 'light' || type === 'dual';
    const freqs = isSword ? [310, 560, 740] : isLight ? [440, 659.25, 880, 1174.66] : [392, 587.33, 783.99];
    if (isSword) {
      this.scheduleNoiseBurst(ctx, now, 0.11, 2600, 0.085, ctx.destination);
    }
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = isSword ? 'sawtooth' : 'triangle';
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isSword ? 1900 : 2800, now + idx * 0.035);
      osc.frequency.setValueAtTime(f, now + idx * 0.035);
      osc.frequency.exponentialRampToValueAtTime(f * (isSword ? 1.18 : 1.32), now + idx * 0.035 + 0.16);
      gain.gain.setValueAtTime(0.068, now + idx * 0.035);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.035 + 0.19);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.035);
      osc.stop(now + idx * 0.035 + 0.2);
    });
  }

  // Smithy anvil strike + warm harmonic chime
  public playUpgrade() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.scheduleNoiseBurst(ctx, now, 0.045, 3600, 0.09, ctx.destination);
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(i === 0 ? 0.12 : 0.085, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.24);
    });
  }

  // Crisp boss stagger break shatter
  public playStaggerBreak() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.scheduleNoiseBurst(ctx, now, 0.22, 1600, 0.16, ctx.destination);
    [220, 146.83, 98].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq * 1.4, now + idx * 0.04);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + idx * 0.04 + 0.25);
      gain.gain.setValueAtTime(0.11, now + idx * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.04);
      osc.stop(now + idx * 0.04 + 0.3);
    });
    // Crystalline glass ring
    [1318.5, 1567.98].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + 0.03 + i * 0.05);
      gain.gain.setValueAtTime(0.075, now + 0.03 + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + 0.03 + i * 0.05);
      osc.stop(now + 0.36);
    });
  }

  // Active Guard / Parry steel ring
  public playGuardParry() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.scheduleNoiseBurst(ctx, now, 0.06, 4400, 0.11, ctx.destination);
    [987.77, 1479.98].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.015);
      osc.frequency.exponentialRampToValueAtTime(f * 0.94, now + 0.22);
      gain.gain.setValueAtTime(0.11, now + i * 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.015);
      osc.stop(now + 0.27);
    });
  }

  // Elemental combo proc chime
  public playComboProc() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 880, 1174.66].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.035);
      osc.frequency.exponentialRampToValueAtTime(f * 1.12, now + i * 0.035 + 0.14);
      gain.gain.setValueAtTime(0.09, now + i * 0.035);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.035 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.035);
      osc.stop(now + i * 0.035 + 0.2);
    });
  }

  public playHeal() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 987.77].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.05);
      gain.gain.setValueAtTime(0.075, now + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 0.24);
    });
  }

  public playCoin() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [1046.5, 1396.91].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.045);
      gain.gain.setValueAtTime(0.07, now + i * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 0.18);
    });
  }

  public playChestFanfare() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.07);
      gain.gain.setValueAtTime(0.095, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.36);
    });
  }

  public playClick() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(380, now + 0.038);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }
}

export const sound = new SoundEngine();
