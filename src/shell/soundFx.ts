class ClassroomSoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.14,
    delaySec = 0,
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  playClick() {
    this.playTone(620, 0.06, 'triangle', 0.08);
  }

  playReveal() {
    this.playTone(523.25, 0.11, 'sine', 0.12, 0);
    this.playTone(659.25, 0.16, 'sine', 0.14, 0.07);
  }

  playSuccess() {
    this.playTone(523.25, 0.12, 'triangle', 0.13, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.13, 0.09);
    this.playTone(783.99, 0.22, 'triangle', 0.15, 0.18);
  }

  playStarAward() {
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.18, 'triangle', 0.13, idx * 0.075);
    });
  }

  playTimerDone() {
    this.playTone(880, 0.18, 'sine', 0.16, 0);
    this.playTone(659.25, 0.18, 'sine', 0.16, 0.22);
    this.playTone(880, 0.35, 'sine', 0.18, 0.44);
  }

  playFreeze() {
    this.playTone(440, 0.14, 'sine', 0.12, 0);
    this.playTone(329.63, 0.22, 'sine', 0.12, 0.12);
  }
}

export const SoundFX = new ClassroomSoundEngine();
