/**
 * Synthesized Web Audio warning sirens for drone speed stops, truck deviations,
 * highway accidents, and urgent hazmat flammable-tanker fire containment.
 */
class WarningAudioController {
  private ctx: AudioContext | null = null;
  private muted = false;
  private lastPlayedAt = 0;

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  playDroneWarning(kind: 'speed' | 'truck' | 'accident' | 'hazmat' = 'speed'): void {
    if (this.muted || typeof window === 'undefined') return;
    const nowMs = Date.now();
    const minGap = kind === 'hazmat' ? 900 : 750;
    if (nowMs - this.lastPlayedAt < minGap) return;
    this.lastPlayedAt = nowMs;

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      const t0 = this.ctx.currentTime;
      if (kind === 'hazmat') {
        // Urgent dual-tone warble containment siren
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(640, t0);
        osc.frequency.linearRampToValueAtTime(1180, t0 + 0.28);
        osc.frequency.linearRampToValueAtTime(640, t0 + 0.56);
        osc.frequency.linearRampToValueAtTime(1240, t0 + 0.82);

        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(0.11, t0 + 0.04);
        gain.gain.setValueAtTime(0.095, t0 + 0.72);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.86);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.88);
        return;
      }

      const freqs =
        kind === 'accident'
          ? [680, 920, 680]
          : kind === 'truck'
            ? [520, 740, 520]
            : [880, 1180, 880];

      freqs.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = kind === 'accident' ? 'sawtooth' : 'triangle';
        const start = t0 + idx * 0.14;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.09, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.13);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + 0.14);
      });
    } catch {
      // Ignore audio errors when autoplay is blocked
    }
  }
}

export const warningAudio = new WarningAudioController();
