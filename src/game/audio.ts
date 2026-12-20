/**
 * Offline procedural Web Audio synthesizer for calm Persian santur & tanbur-inspired
 * background harmony and crisp tactile puzzle sound effects. Zero external audio files needed.
 */
class PersianAudioEngine {
  private ctx: AudioContext | null = null;
  private masterMusicGain: GainNode | null = null;
  private masterSfxGain: GainNode | null = null;
  private sfxEnabled = true;
  private musicEnabled = true;
  private musicTimer: number | null = null;
  private melodyStep = 0;
  private phraseIndex = 0;

  // Dastgah-e Shur / Bayat-e Isfahan inspired calm frequencies (D4-based)
  private readonly santurScale = [
    293.66, // D4
    329.63, // E4
    349.23, // F4
    392.0,  // G4
    440.0,  // A4
    466.16, // Bb4
    523.25, // C5
    587.33, // D5
  ];

  // Two gentle alternating Persian phrases for soothing, non-repetitive ambience
  private readonly phrases: number[][] = [
    [0, 2, 4, -1, 3, 2, 1, 0, -1, 4, 5, 4, 3, 2, 0, -1],
    [4, -1, 6, 5, 4, 3, 2, -1, 3, 4, 2, 1, 0, -1, 0, -1],
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      this.ctx = ctx;

      this.masterMusicGain = ctx.createGain();
      this.masterMusicGain.gain.value = this.musicEnabled ? 0.85 : 0;
      this.masterMusicGain.connect(ctx.destination);

      this.masterSfxGain = ctx.createGain();
      this.masterSfxGain.gain.value = this.sfxEnabled ? 0.9 : 0;
      this.masterSfxGain.connect(ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public configure(musicEnabled: boolean, sfxEnabled: boolean): void {
    this.musicEnabled = musicEnabled;
    this.sfxEnabled = sfxEnabled;
    if (this.masterMusicGain && this.ctx) {
      this.masterMusicGain.gain.setTargetAtTime(musicEnabled ? 0.85 : 0, this.ctx.currentTime, 0.08);
    }
    if (this.masterSfxGain && this.ctx) {
      this.masterSfxGain.gain.setTargetAtTime(sfxEnabled ? 0.9 : 0, this.ctx.currentTime, 0.04);
    }
    if (!musicEnabled) {
      this.stopMusic();
    }
  }

  public unlockAndStartMusic(): void {
    if (!this.musicEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.musicTimer !== null) return;

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || document.hidden) return;
      const pattern = this.phrases[this.phraseIndex % this.phrases.length];
      const noteIdx = pattern[this.melodyStep % pattern.length];
      this.melodyStep++;
      if (this.melodyStep >= pattern.length) {
        this.melodyStep = 0;
        this.phraseIndex = (this.phraseIndex + 1) % this.phrases.length;
      }

      // Subtle warm tanbur fifth drone every bar opening
      if (this.melodyStep === 1) {
        this.playWarmDrone(146.83, 0.018, 3.6); // D3
        this.playWarmDrone(220.0, 0.012, 3.4);  // A3
      }
      if (noteIdx < 0) return;

      const freq = this.santurScale[noteIdx];
      this.pluckSantur(freq, 0.028, 1.55);
      // Soft sympathetic octave string every 4th beat
      if (this.melodyStep % 4 === 0) {
        this.pluckSantur(freq * 0.5, 0.016, 2.1);
      }
    }, 680);
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playWarmDrone(freq: number, volume: number, duration: number): void {
    const ctx = this.ctx;
    const dest = this.masterMusicGain;
    if (!ctx || !dest) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.65);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(now);
    osc.stop(now + duration + 0.08);
  }

  private pluckSantur(freq: number, volume: number, duration: number): void {
    const ctx = this.ctx;
    const dest = this.masterMusicGain;
    if (!ctx || !dest) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    harm.type = 'sine';
    harm.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1650, now);
    filter.frequency.exponentialRampToValueAtTime(380, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    harm.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(now);
    harm.start(now);
    osc.stop(now + duration + 0.06);
    harm.stop(now + duration + 0.06);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    endFreq?: number,
    delay = 0,
  ): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    const dest = this.masterSfxGain;
    if (!ctx || !dest) return;
    const now = ctx.currentTime + delay;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  public playClick(): void {
    this.playTone(540, 0.065, 'triangle', 0.055, 690);
  }

  public playLetterSelect(chainIndex: number): void {
    const scale = [392, 440, 493.88, 523.25, 587.33, 659.25, 783.99];
    const freq = scale[chainIndex % scale.length];
    this.playTone(freq, 0.13, 'triangle', 0.08, freq * 1.03);
  }

  public playWordCorrect(): void {
    this.playTone(523.25, 0.22, 'triangle', 0.095, undefined, 0);
    this.playTone(659.25, 0.24, 'triangle', 0.095, undefined, 0.07);
    this.playTone(783.99, 0.36, 'sine', 0.105, undefined, 0.14);
  }

  public playExtraWord(): void {
    this.playTone(587.33, 0.18, 'sine', 0.08, undefined, 0);
    this.playTone(880, 0.28, 'triangle', 0.085, undefined, 0.08);
    this.playTone(1046.5, 0.3, 'sine', 0.07, undefined, 0.15);
  }

  public playWordWrong(): void {
    this.playTone(215, 0.15, 'triangle', 0.055, 160, 0);
    this.playTone(165, 0.17, 'triangle', 0.05, 125, 0.06);
  }

  public playCoin(): void {
    this.playTone(1046.5, 0.12, 'sine', 0.07, 1318.5, 0);
    this.playTone(1567.98, 0.22, 'sine', 0.065, undefined, 0.07);
  }

  public playRewardClaim(): void {
    this.playTone(587.33, 0.16, 'triangle', 0.08, undefined, 0);
    this.playTone(783.99, 0.18, 'triangle', 0.085, undefined, 0.075);
    this.playTone(1046.5, 0.24, 'sine', 0.09, undefined, 0.15);
    this.playTone(1318.5, 0.42, 'sine', 0.085, undefined, 0.23);
  }

  public playHint(): void {
    this.playTone(659.25, 0.18, 'sine', 0.075, 783.99, 0);
    this.playTone(987.77, 0.28, 'triangle', 0.07, 1174.66, 0.09);
  }

  public playWheelTick(): void {
    this.playTone(760, 0.038, 'triangle', 0.038, 520);
  }

  public playShuffle(): void {
    this.playTone(460, 0.065, 'triangle', 0.055, 620, 0);
    this.playTone(580, 0.08, 'triangle', 0.055, 760, 0.045);
  }

  public playLevelComplete(): void {
    const notes = [392, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.34, 'triangle', 0.09, undefined, idx * 0.09);
    });
    this.playTone(1174.66, 0.65, 'sine', 0.095, undefined, 0.48);
  }

  public playRegionUnlock(): void {
    const chord = [440, 554.37, 659.25, 880, 1108.73];
    chord.forEach((n, idx) => {
      this.playTone(n, 0.46, 'sine', 0.085, undefined, idx * 0.11);
    });
  }
}

export const audioEngine = new PersianAudioEngine();
