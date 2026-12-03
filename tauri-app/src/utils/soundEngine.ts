// Web Audio API Xianxia SFX Engine — không cần file mp3, nhẹ & phản hồi tức thì 0ms

export type AmbienceMode = 'off' | 'rain' | 'wind' | 'zen';

const MUTE_KEY = 'pomodoro_tutien_sfx_muted';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = localStorage.getItem(MUTE_KEY) === '1';
  private ambienceMode: AmbienceMode = 'off';
  private ambienceVolume: number = 0.45;
  private ambienceNodes: AudioNode[] = [];
  private ambienceGain: GainNode | null = null;
  private ambienceTimer: number | null = null;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
    return this.muted;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'triangle',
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
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoiseBurst(duration = 0.14, gainPeak = 0.12, filterFreq = 1200, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  /** Đòn đánh thường / Kiếm khí */
  public playSlash() {
    this.playNoiseBurst(0.11, 0.13, 2100);
    this.playTone(540, 140, 0.13, 'sawtooth', 0.08);
  }

  /** Bạo kích / Khắc hệ — nặng & giòn */
  public playCrit() {
    this.playNoiseBurst(0.18, 0.2, 950);
    this.playTone(160, 42, 0.24, 'sawtooth', 0.18);
    this.playTone(920, 420, 0.16, 'triangle', 0.11, 0.02);
  }

  /** Đại Chiêu (Ulti) — sấm nổ + chuông tiên */
  public playUltimate() {
    this.playTone(110, 320, 0.22, 'sawtooth', 0.12);
    this.playNoiseBurst(0.35, 0.22, 650, 0.16);
    this.playTone(180, 38, 0.42, 'sine', 0.22, 0.16);
    this.playTone(660, 880, 0.28, 'triangle', 0.09, 0.2);
  }

  /** Sát Chiêu Hợp Kích (Combo Move) — bùng nổ đa tầng */
  public playCombo() {
    this.playTone(261, 523, 0.16, 'triangle', 0.11, 0);
    this.playTone(329, 659, 0.16, 'triangle', 0.11, 0.08);
    this.playTone(392, 784, 0.2, 'triangle', 0.12, 0.16);
    this.playNoiseBurst(0.42, 0.25, 520, 0.22);
    this.playTone(140, 34, 0.5, 'sawtooth', 0.2, 0.22);
  }

  /** Hộ Thuẫn / Khiên */
  public playShield() {
    this.playTone(520, 880, 0.22, 'sine', 0.11);
    this.playTone(780, 1180, 0.26, 'triangle', 0.08, 0.05);
  }

  /** Hồi phục HP */
  public playHeal() {
    this.playTone(440, 587, 0.18, 'sine', 0.09, 0);
    this.playTone(587, 880, 0.24, 'sine', 0.09, 0.1);
  }

  /** Đóng băng / Choáng */
  public playFreeze() {
    this.playTone(1400, 2200, 0.12, 'sine', 0.09);
    this.playNoiseBurst(0.14, 0.12, 3400, 0.04);
  }

  /** Chiến thắng (Ngũ cung Tu Tiên) */
  public playVictory() {
    [523, 587, 659, 784, 1046].forEach((f, idx) => {
      this.playTone(f, f * 1.01, 0.28, 'triangle', 0.11, idx * 0.09);
    });
  }

  /** Thất bại */
  public playDefeat() {
    this.playTone(220, 146, 0.35, 'sawtooth', 0.1, 0);
    this.playTone(146, 98, 0.5, 'sine', 0.12, 0.25);
  }

  /** Chuông đồng Bế Quan Pomodoro */
  public playGong() {
    this.playTone(220, 218, 1.1, 'sine', 0.15, 0);
    this.playTone(440, 438, 0.85, 'triangle', 0.08, 0);
    this.playTone(660, 656, 0.6, 'sine', 0.05, 0.02);
  }

  /** Tiếng Chuông Thiền ngân vang sâu lắng (2 hồi) khi hết Pomodoro hoặc hết 5p thư giãn */
  public playZenBell() {
    const strike = (delay: number) => {
      // Âm nền trầm ấm + bồi âm chuông đồng ngân dài 2.8 giây
      this.playTone(261.63, 259.5, 2.8, 'sine', 0.22, delay);
      this.playTone(523.25, 520.0, 2.2, 'sine', 0.12, delay);
      this.playTone(784.0, 779.0, 1.5, 'triangle', 0.07, delay + 0.015);
      this.playTone(1318.5, 1310.0, 0.9, 'sine', 0.04, delay + 0.02);
    };
    strike(0);
    strike(1.35);
  }

  /** Thiên Lôi Độ Kiếp — tiếng sét nổ giòn + sấm rền trầm */
  public playThunder() {
    this.playNoiseBurst(0.14, 0.3, 2400, 0);
    this.playNoiseBurst(0.65, 0.24, 240, 0.05);
    this.playTone(120, 28, 0.75, 'sawtooth', 0.2, 0.04);
    this.playTone(68, 22, 0.9, 'sine', 0.24, 0.08);
  }

  /** Dừng nhạc nền tập trung */
  public stopAmbience() {
    if (this.ambienceTimer !== null) {
      window.clearInterval(this.ambienceTimer);
      this.ambienceTimer = null;
    }
    this.ambienceNodes.forEach((n) => {
      try {
        if ('stop' in n && typeof (n as AudioScheduledSourceNode).stop === 'function') {
          (n as AudioScheduledSourceNode).stop();
        }
        n.disconnect();
      } catch {
        // ignore
      }
    });
    this.ambienceNodes = [];
    this.ambienceGain = null;
    this.ambienceMode = 'off';
  }

  public getAmbienceMode(): AmbienceMode {
    return this.ambienceMode;
  }

  public setAmbienceVolume(vol: number) {
    this.ambienceVolume = Math.max(0.05, Math.min(1, vol));
    if (this.ambienceGain && this.ctx) {
      const base = this.ambienceMode === 'zen' ? 0.08 : 0.16;
      this.ambienceGain.gain.setTargetAtTime(base * this.ambienceVolume, this.ctx.currentTime, 0.1);
    }
  }

  /** Bật âm thanh tập trung khi Bế Quan (Mưa Rơi / Gió Núi / Chuông Thiền) */
  public setAmbience(mode: AmbienceMode, volume?: number) {
    if (typeof volume === 'number') {
      this.ambienceVolume = Math.max(0.05, Math.min(1, volume));
    }
    this.stopAmbience();
    if (mode === 'off' || typeof window === 'undefined') return;

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const ctx = this.ctx;
    this.ambienceMode = mode;

    const masterGain = ctx.createGain();
    const baseGain = mode === 'zen' ? 0.08 : 0.16;
    masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(baseGain * this.ambienceVolume, ctx.currentTime + 0.6);
    masterGain.connect(ctx.destination);
    this.ambienceGain = masterGain;
    this.ambienceNodes.push(masterGain);

    if (mode === 'rain' || mode === 'wind') {
      // Tạo buffer pink-ish noise dài 3 giây lặp mượt
      const len = ctx.sampleRate * 3;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.06) * 0.45;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      if (mode === 'rain') {
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1150, ctx.currentTime);
      } else {
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(380, ctx.currentTime);
        filter.Q.setValueAtTime(2.2, ctx.currentTime);
        // Gió núi thổi nhẹ lên xuống bằng LFO
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.setValueAtTime(0.14, ctx.currentTime);
        lfoGain.gain.setValueAtTime(170, ctx.currentTime);
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
        this.ambienceNodes.push(lfo, lfoGain);
      }

      noise.connect(filter);
      filter.connect(masterGain);
      noise.start();
      this.ambienceNodes.push(noise, filter);
    } else if (mode === 'zen') {
      // Âm nền bát đồng thiền định ấm áp + chuông cổ tự ngân nhẹ mỗi 7s
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(136.1, ctx.currentTime); // Om frequency
      osc2.frequency.setValueAtTime(204.15, ctx.currentTime); // Perfect fifth
      osc1.connect(masterGain);
      osc2.connect(masterGain);
      osc1.start();
      osc2.start();
      this.ambienceNodes.push(osc1, osc2);

      const strikeBell = () => {
        if (this.ambienceMode !== 'zen' || !this.ctx) return;
        this.playTone(396, 394, 2.2, 'sine', 0.07 * this.ambienceVolume, 0);
        this.playTone(594, 591, 1.6, 'triangle', 0.03 * this.ambienceVolume, 0.02);
      };
      strikeBell();
      this.ambienceTimer = window.setInterval(strikeBell, 7000);
    }
  }

  // Tiếng đặt quân cờ cạch gỗ thanh thoát
  public playChessMove() {
    this.playTone(420, 140, 0.06, 'triangle', 0.14);
    this.playNoiseBurst(0.04, 0.07, 1600);
  }

  // Hiệu ứng âm thanh ăn quân cờ uy lực (tăng lực với Xe / Mã / Pháo / Tướng)
  public playChessCapture(isHeavy = false) {
    this.playTone(isHeavy ? 260 : 320, 75, 0.16, 'sawtooth', isHeavy ? 0.16 : 0.12);
    this.playNoiseBurst(0.14, isHeavy ? 0.16 : 0.11, isHeavy ? 1800 : 1400);
    this.playTone(isHeavy ? 880 : 720, isHeavy ? 1320 : 980, 0.22, 'sine', 0.1, 0.04);
  }
}

export const sfx = new SoundEngine();
