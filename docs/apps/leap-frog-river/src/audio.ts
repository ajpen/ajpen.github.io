import { Howl, Howler } from 'howler';

type SfxName =
  | 'boing'
  | 'land'
  | 'splash'
  | 'crack'
  | 'goldenfly'
  | 'waterfall'
  | 'thunder'
  | 'rustle'
  | 'click'
  | 'gameover';

class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxName, Howl>> = {};
  private initialized = false;
  private bgmStarted = false;
  private muted = false;

  public init(): void {
    if (this.initialized) return;
    this.initialized = true;
    // Manage AudioContext resume explicitly with .catch() to prevent unhandled InvalidStateError
    Howler.autoUnlock = false;

    this.bgm = new Howl({
      src: ['assets/audio/bgm_river.mp3'],
      loop: true,
      volume: 0.38,
      preload: true,
    });

    const defs: Record<SfxName, { src: string; volume: number }> = {
      boing: { src: 'assets/audio/sfx_boing.wav', volume: 0.52 },
      land: { src: 'assets/audio/sfx_land.wav', volume: 0.42 },
      splash: { src: 'assets/audio/sfx_splash.wav', volume: 0.65 },
      crack: { src: 'assets/audio/sfx_crack.wav', volume: 0.72 },
      goldenfly: { src: 'assets/audio/sfx_goldenfly.wav', volume: 0.6 },
      waterfall: { src: 'assets/audio/sfx_waterfall.wav', volume: 0.68 },
      thunder: { src: 'assets/audio/sfx_thunder.wav', volume: 0.42 },
      rustle: { src: 'assets/audio/sfx_rustle.wav', volume: 0.34 },
      click: { src: 'assets/audio/sfx_click.wav', volume: 0.48 },
      gameover: { src: 'assets/audio/sfx_gameover.wav', volume: 0.58 },
    };

    for (const [key, cfg] of Object.entries(defs) as [SfxName, { src: string; volume: number }][]) {
      this.sfx[key] = new Howl({
        src: [cfg.src],
        volume: cfg.volume,
        preload: true,
      });
    }

    Howler.mute(this.muted);
  }

  public unlockAndStartBgm(): void {
    if (!this.initialized) this.init();
    try {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        Howler.ctx.resume().catch(() => {});
      }
      if (this.bgm && !this.bgmStarted) {
        this.bgmStarted = true;
        this.bgm.play();
      }
    } catch {
      // Ignore audio device errors
    }
  }

  public play(name: SfxName, rateVariation = 0): void {
    if (!this.initialized || this.muted) return;
    const sound = this.sfx[name];
    if (!sound) return;
    try {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        Howler.ctx.resume().catch(() => {});
      }
      const id = sound.play();
      if (rateVariation > 0) {
        const rate = 1 + (Math.random() * 2 - 1) * rateVariation;
        sound.rate(rate, id);
      }
    } catch {
      // Ignore audio device errors
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    Howler.mute(muted);
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }
}

export const audio = new AudioManager();
