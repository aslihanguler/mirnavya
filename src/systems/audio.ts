import { save } from './save';

/*
 * Tüm sesler WebAudio ile anında sentezleniyor — ses dosyası yok.
 * Tarayıcılar ilk dokunuşa kadar sesi kilitler; unlock() ilk girdide çağrılır.
 */

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicGain!: GainNode;
  private musicTimer: number | null = null;
  private nextNoteTime = 0;
  private step = 0;
  private melody: number[] = [];

  unlock(): void {
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.11;
      this.musicGain.connect(this.master);
      document.addEventListener('visibilitychange', () => {
        if (!this.ctx) return;
        if (document.hidden) void this.ctx.suspend();
        else void this.ctx.resume();
      });
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    if (save.data.settings.music) this.startMusic();
  }

  private get ok(): boolean {
    return !!this.ctx && save.data.settings.sound;
  }

  private tone(freq: number, dur: number, type: OscillatorType, vol: number, when = 0, slideTo?: number, dest?: AudioNode): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(dest ?? this.master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private noise(dur: number, vol: number, filterFreq: number, type: BiquadFilterType = 'bandpass'): void {
    if (!this.ctx) return;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = filterFreq;
    const g = this.ctx.createGain();
    const t = this.ctx.currentTime;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start();
  }

  click(): void {
    if (this.ok) this.tone(880, 0.05, 'square', 0.05);
  }

  pop(): void {
    if (this.ok) this.tone(520, 0.12, 'sine', 0.25, 0, 260);
  }

  nom(): void {
    if (!this.ok) return;
    this.tone(220, 0.07, 'triangle', 0.18);
    this.tone(260, 0.07, 'triangle', 0.14, 0.12);
  }

  meow(pitch = 1): void {
    if (!this.ctx || !this.ok) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(480 * pitch, t);
    o.frequency.linearRampToValueAtTime(820 * pitch, t + 0.14);
    o.frequency.linearRampToValueAtTime(560 * pitch, t + 0.42);
    f.type = 'bandpass';
    f.Q.value = 3;
    f.frequency.setValueAtTime(900, t);
    f.frequency.linearRampToValueAtTime(1800, t + 0.15);
    f.frequency.linearRampToValueAtTime(1000, t + 0.42);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    o.connect(f).connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.5);
  }

  purr(): void {
    if (!this.ctx || !this.ok) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.value = 48;
    lfo.frequency.value = 22;
    lfoGain.gain.value = 0.08;
    g.gain.value = 0.0001;
    g.gain.exponentialRampToValueAtTime(0.1, t + 0.2);
    g.gain.setValueAtTime(0.1, t + 1.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 300;
    lfo.connect(lfoGain).connect(g.gain);
    o.connect(f).connect(g).connect(this.master);
    o.start(t);
    lfo.start(t);
    o.stop(t + 2.3);
    lfo.stop(t + 2.3);
  }

  /** "Pış pış pış": üç kısa, tıslamalı fısıltı */
  pispis(): void {
    if (!this.ok) return;
    for (let i = 0; i < 3; i++) window.setTimeout(() => this.noise(0.09, 0.09, 5200, 'highpass'), i * 150);
  }

  sneeze(): void {
    if (!this.ok) return;
    this.tone(900, 0.08, 'triangle', 0.08, 0, 1400);
    window.setTimeout(() => this.noise(0.18, 0.1, 2600), 90);
  }

  heal(): void {
    if (!this.ok) return;
    [659.25, 783.99, 987.77, 1318.5].forEach((f, i) => this.tone(f, 0.35, 'sine', 0.12, i * 0.07));
    this.sparkle();
  }

  hiss(): void {
    if (this.ok) this.noise(0.25, 0.12, 4000, 'highpass');
  }

  chime(): void {
    if (!this.ok) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.5, 'triangle', 0.16, i * 0.09));
  }

  sparkle(): void {
    if (!this.ok) return;
    [1318.5, 1568, 2093].forEach((f, i) => this.tone(f, 0.25, 'sine', 0.07, i * 0.06));
  }

  // ——— Müzik: pentatonik, rastgele ama yumuşak bir ninni ———

  setMusic(on: boolean): void {
    save.data.settings.music = on;
    save.persist();
    if (on) this.startMusic();
    else this.stopMusic();
  }

  setSound(on: boolean): void {
    save.data.settings.sound = on;
    save.persist();
  }

  private startMusic(): void {
    if (!this.ctx || this.musicTimer !== null) return;
    this.nextNoteTime = this.ctx.currentTime + 0.2;
    this.step = 0;
    this.newMelody();
    this.musicTimer = window.setInterval(() => this.schedule(), 100);
  }

  private stopMusic(): void {
    if (this.musicTimer !== null) clearInterval(this.musicTimer);
    this.musicTimer = null;
  }

  private newMelody(): void {
    const scale = [0, 2, 4, 7, 9, 12, 14, 16];
    let idx = 3;
    this.melody = [];
    for (let i = 0; i < 16; i++) {
      idx = Math.max(0, Math.min(scale.length - 1, idx + Math.floor(Math.random() * 5) - 2));
      this.melody.push(Math.random() < 0.25 ? -1 : scale[idx]);
    }
  }

  private schedule(): void {
    if (!this.ctx) return;
    const beat = 0.42;
    const chords = [0, -3, 5, 7];
    while (this.nextNoteTime < this.ctx.currentTime + 0.3) {
      const when = this.nextNoteTime - this.ctx.currentTime;
      const n = this.melody[this.step % 16];
      const root = 261.63;
      if (n >= 0) this.tone(root * Math.pow(2, n / 12), beat * 1.6, 'triangle', 0.5, when, undefined, this.musicGain);
      if (this.step % 4 === 0) {
        const c = chords[Math.floor(this.step / 4) % 4];
        this.tone((root / 2) * Math.pow(2, c / 12), beat * 3.8, 'sine', 0.55, when, undefined, this.musicGain);
      }
      this.step++;
      if (this.step % 64 === 0) this.newMelody();
      this.nextNoteTime += beat;
    }
  }
}

export const sfx = new AudioEngine();
