type SoundListener = (enabled: boolean) => void;

class SoundEngineSingleton {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private compressorNode: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = true;
  private listeners = new Set<SoundListener>();

  public isEnabled(): boolean {
    return this.enabled;
  }

  public subscribe(listener: SoundListener): () => void {
    this.listeners.add(listener);
    listener(this.enabled);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    this.listeners.forEach((fn) => fn(this.enabled));
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(next ? 0.21 : 0, now + 0.04);
    }
    this.notify();
    if (next) {
      this.playCrispClick();
    }
  }

  public toggle(): boolean {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();

      // Master chain: Voices -> 4200Hz Low-Pass Shelf -> Master Gain (0.21) -> Compressor -> Destination
      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.value = 4200;
      this.filterNode.Q.value = 0.7;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? 0.21 : 0;

      this.compressorNode = this.ctx.createDynamicsCompressor();
      this.compressorNode.threshold.value = -14;
      this.compressorNode.knee.value = 18;
      this.compressorNode.ratio.value = 3.5;
      this.compressorNode.attack.value = 0.003;
      this.compressorNode.release.value = 0.15;

      this.filterNode.connect(this.masterGain);
      this.masterGain.connect(this.compressorNode);
      this.compressorNode.connect(this.ctx.destination);

      // Pre-generate 0.35s reusable white-noise buffer for instant zero-allocation playback
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.35);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const channel = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        channel[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'NotAllowedError')) {
          console.error('Unable to resume the interface audio context.', error);
        }
      });
    }
  }

  private ensureReady(): AudioContext | null {
    if (!this.enabled) return null;
    this.unlock();
    return this.ctx;
  }

  /** Randomize pitch/frequency by ±4% for natural switch-to-switch variation */
  private vary(value: number): number {
    return value * (1 + (Math.random() * 2 - 1) * 0.04);
  }

  /** 1. Default Crispy ASMR Switch Click ('thock-snap') */
  public playCrispClick(): void {
    const ctx = this.ensureReady();
    if (!ctx || !this.filterNode || !this.noiseBuffer) return;

    const now = ctx.currentTime;

    // 14ms bandpass-filtered white-noise micro-transient (2400Hz, Q 2.8)
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(this.vary(2400), now);
    bp.Q.setValueAtTime(2.8, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, now);
    noiseGain.gain.linearRampToValueAtTime(0.45, now + 0.0015);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);

    noiseSrc.connect(bp);
    bp.connect(noiseGain);
    noiseGain.connect(this.filterNode);
    noiseSrc.start(now);
    noiseSrc.stop(now + 0.018);

    // 38ms warm damped sine pitch-drop (260Hz -> 95Hz)
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(this.vary(260), now);
    osc.frequency.exponentialRampToValueAtTime(this.vary(95), now + 0.036);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.linearRampToValueAtTime(0.62, now + 0.002);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);

    osc.connect(oscGain);
    oscGain.connect(this.filterNode);
    osc.start(now);
    osc.stop(now + 0.042);
  }

  /** 2. Playful Harmonic Pop (for 'Jinson.' hero interaction) */
  public playHeroPop(): void {
    const ctx = this.ensureReady();
    if (!ctx || !this.filterNode) return;

    this.playCrispClick();
    const now = ctx.currentTime;

    const freqs = [this.vary(440), this.vary(660)];
    freqs.forEach((freq, idx) => {
      const start = now + idx * 0.022;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.34 : 0.24, start + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.145);

      osc.connect(gain);
      gain.connect(this.filterNode!);
      osc.start(start);
      osc.stop(start + 0.155);
    });
  }

  /** 3. Tactile Card Flip / Swish (for EXECOM ID badge & Section 05 Lightbox) */
  public playCardFlip(): void {
    const ctx = this.ensureReady();
    if (!ctx || !this.filterNode || !this.noiseBuffer) return;

    const now = ctx.currentTime;

    // 95ms airy low-pass-swept noise swoosh (600Hz -> 1800Hz -> 400Hz)
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this.noiseBuffer;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.setValueAtTime(1.4, now);
    lp.frequency.setValueAtTime(this.vary(600), now);
    lp.frequency.linearRampToValueAtTime(this.vary(1800), now + 0.045);
    lp.frequency.exponentialRampToValueAtTime(this.vary(400), now + 0.095);

    const swooshGain = ctx.createGain();
    swooshGain.gain.setValueAtTime(0.0001, now);
    swooshGain.gain.linearRampToValueAtTime(0.32, now + 0.028);
    swooshGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

    noiseSrc.connect(lp);
    lp.connect(swooshGain);
    swooshGain.connect(this.filterNode);
    noiseSrc.start(now);
    noiseSrc.stop(now + 0.1);

    // Gentle tactile latch click at the end (+68ms)
    const latchTime = now + 0.068;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(this.vary(310), latchTime);
    osc.frequency.exponentialRampToValueAtTime(this.vary(115), latchTime + 0.028);

    const latchGain = ctx.createGain();
    latchGain.gain.setValueAtTime(0.0001, latchTime);
    latchGain.gain.linearRampToValueAtTime(0.38, latchTime + 0.002);
    latchGain.gain.exponentialRampToValueAtTime(0.0001, latchTime + 0.032);

    osc.connect(latchGain);
    latchGain.connect(this.filterNode);
    osc.start(latchTime);
    osc.stop(latchTime + 0.035);
  }

  /** 4. Muted Locked-Slot Dull Thud (for locked After Effects, Photoshop, Premiere Pro) */
  public playLockedThud(): void {
    const ctx = this.ensureReady();
    if (!ctx || !this.filterNode) return;

    const now = ctx.currentTime;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(this.vary(500), now);
    lp.Q.setValueAtTime(1.1, now);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(this.vary(150), now);
    osc.frequency.exponentialRampToValueAtTime(this.vary(65), now + 0.044);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.58, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.046);

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(this.filterNode);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  /** 5. Warm Chime Confirmation (for Copy Email & Message Dispatch) */
  public playConfirmChime(): void {
    const ctx = this.ensureReady();
    if (!ctx || !this.filterNode) return;

    const now = ctx.currentTime;
    const notes = [this.vary(523.25), this.vary(659.25)];

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.062;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      const harmonic = ctx.createOscillator();
      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(freq * 2, start);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.24, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.32);

      const harmGain = ctx.createGain();
      harmGain.gain.setValueAtTime(0.0001, start);
      harmGain.gain.linearRampToValueAtTime(0.06, start + 0.008);
      harmGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);

      osc.connect(gain);
      harmonic.connect(harmGain);
      gain.connect(this.filterNode!);
      harmGain.connect(this.filterNode!);

      osc.start(start);
      osc.stop(start + 0.34);
      harmonic.start(start);
      harmonic.stop(start + 0.2);
    });
  }
}

export const soundEngine = new SoundEngineSingleton();
