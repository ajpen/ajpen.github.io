import Phaser from 'phaser';
import { audio } from '../audio';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  public preload(): void {
    const { width, height } = this.scale;
    const loadingText = this.add
      .text(width / 2, height / 2, 'Loading Leap Frog River...', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '22px',
        color: '#b8f2e6',
      })
      .setOrigin(0.5);

    this.load.on('complete', () => {
      loadingText.destroy();
    });

    this.load.image('river_water', 'assets/backgrounds/river_water.png');
    this.load.image('bank_left', 'assets/backgrounds/bank_left.png');
    this.load.image('heart_leaf', 'assets/sprites/heart_leaf.png');

    this.load.spritesheet('lily_pads', 'assets/sprites/lily_pads_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    this.load.spritesheet('frog_jump', 'assets/sprites/frog_jump_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    this.load.spritesheet('goldenfly_fly', 'assets/sprites/goldenfly_fly_8x4.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  public create(): void {
    this.createEffectTextures();
    audio.init();

    if (!this.anims.exists('goldenfly_hover')) {
      this.anims.create({
        key: 'goldenfly_hover',
        frames: this.anims.generateFrameNumbers('goldenfly_fly', { start: 0, end: 11 }),
        frameRate: 14,
        repeat: -1,
      });
    }

    const startNext = () => {
      this.scene.start('GameScene');
    };

    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]).then(startNext);
    } else {
      startNext();
    }
  }

  private createEffectTextures(): void {
    if (!this.textures.exists('water_drop')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xbef8ff, 0.95);
      g.fillCircle(8, 8, 6);
      g.fillStyle(0xffffff, 0.9);
      g.fillCircle(6, 6, 2.5);
      g.generateTexture('water_drop', 16, 16);
      g.destroy();
    }

    if (!this.textures.exists('gold_sparkle')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffe169, 1);
      g.fillCircle(8, 8, 5);
      g.fillStyle(0xffffff, 0.95);
      g.fillCircle(8, 8, 2.5);
      g.generateTexture('gold_sparkle', 16, 16);
      g.destroy();
    }

    if (!this.textures.exists('foam_puff')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xe8fbff, 0.85);
      g.fillCircle(16, 16, 14);
      g.fillStyle(0xffffff, 0.9);
      g.fillCircle(13, 13, 8);
      g.generateTexture('foam_puff', 32, 32);
      g.destroy();
    }

    if (!this.textures.exists('glow_ring')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.lineStyle(5, 0x7efce8, 0.95);
      g.strokeCircle(64, 64, 52);
      g.lineStyle(2.5, 0xfff3b0, 0.8);
      g.strokeCircle(64, 64, 42);
      g.generateTexture('glow_ring', 128, 128);
      g.destroy();
    }

    if (!this.textures.exists('leaf_shard')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x7c8f38, 1);
      g.beginPath();
      g.moveTo(4, 18);
      g.lineTo(14, 3);
      g.lineTo(26, 12);
      g.lineTo(18, 25);
      g.closePath();
      g.fillPath();
      g.lineStyle(2, 0x3b2d12, 0.95);
      g.strokePath();
      g.generateTexture('leaf_shard', 30, 30);
      g.destroy();
    }
  }
}
