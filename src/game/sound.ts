class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.14,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  jump() {
    this.playTone(280, 560, 0.16, 'sine', 0.13);
  }

  doubleJump() {
    this.playTone(420, 780, 0.18, 'triangle', 0.13);
  }

  sweep() {
    this.playTone(620, 320, 0.14, 'triangle', 0.11);
    this.playTone(760, 1080, 0.14, 'sine', 0.09, 0.05);
  }

  food() {
    this.playTone(523.25, 659.25, 0.11, 'sine', 0.12);
    this.playTone(659.25, 783.99, 0.14, 'sine', 0.12, 0.07);
  }

  positive() {
    this.playTone(587.33, 880, 0.12, 'triangle', 0.11);
    this.playTone(880, 1174.66, 0.16, 'sine', 0.11, 0.08);
  }

  coin() {
    this.playTone(987.77, 1318.51, 0.09, 'sine', 0.11);
    this.playTone(1318.51, 1567.98, 0.15, 'sine', 0.1, 0.06);
  }

  heart() {
    this.playTone(523.25, 659.25, 0.12, 'sine', 0.13);
    this.playTone(659.25, 783.99, 0.12, 'sine', 0.13, 0.08);
    this.playTone(783.99, 1046.5, 0.22, 'sine', 0.14, 0.16);
  }

  clearNegative() {
    this.playTone(440, 880, 0.12, 'triangle', 0.13);
    this.playTone(660, 1046.5, 0.15, 'sine', 0.12, 0.07);
  }

  wildClear() {
    this.playTone(523.25, 783.99, 0.12, 'triangle', 0.12);
    this.playTone(783.99, 1046.5, 0.16, 'sine', 0.12, 0.08);
  }

  bump() {
    this.playTone(210, 95, 0.22, 'sawtooth', 0.09);
  }

  stageUp() {
    this.playTone(523.25, 523.25, 0.1, 'triangle', 0.12);
    this.playTone(659.25, 659.25, 0.1, 'triangle', 0.12, 0.1);
    this.playTone(783.99, 783.99, 0.1, 'triangle', 0.12, 0.2);
    this.playTone(1046.5, 1046.5, 0.25, 'sine', 0.14, 0.3);
  }

  gameOver() {
    this.playTone(440, 349.23, 0.18, 'triangle', 0.11);
    this.playTone(349.23, 261.63, 0.28, 'sine', 0.11, 0.16);
  }
}

export const soundFX = new SoundEngine();
