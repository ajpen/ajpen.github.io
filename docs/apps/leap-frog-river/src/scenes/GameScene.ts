import Phaser from 'phaser';
import { audio } from '../audio';
import {
  loadBestScore,
  loadMutedSetting,
  registerAutoSave,
  saveBestScore,
  saveMutedSetting,
} from '../platform';
import { GameScreen, GameStateSnapshot, HopDirection, PadVariant } from '../types';

interface BrokenPadDecoy {
  col: number;
  visualCol: number;
  inStartCol: number;
  baseRotation: number;
  wobblePhase: number;
  broken: boolean;
  sprite: Phaser.GameObjects.Sprite;
  shadow: Phaser.GameObjects.Ellipse;
}

interface PadEntity {
  rowIndex: number;
  prevTargetCol: number;
  startCol: number;
  targetCol: number;
  visualCol: number;
  variant: PadVariant;
  driftState: 'incoming' | 'waiting_drift' | 'telegraph' | 'gliding' | 'settled';
  driftTimer: number;
  inProgress: number;
  inStartCol: number;
  inOffsetY: number;
  hasGoldenfly: boolean;
  goldenflyCollected: boolean;
  isWaterfall: boolean;
  waterfallTriggered: boolean;
  dipAmount: number;
  baseRotation: number;
  bobPhase: number;
  sprite: Phaser.GameObjects.Sprite;
  shadow: Phaser.GameObjects.Ellipse;
  ripple: Phaser.GameObjects.Image;
  brokenDecoy?: BrokenPadDecoy;
  flySprite?: Phaser.GameObjects.Sprite;
  flyGlow?: Phaser.GameObjects.Arc;
  waterfallGroup?: Phaser.GameObjects.Container;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

interface SurfaceRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: number;
}

interface ActiveHop {
  dir: HopDirection;
  isMiss: boolean;
  hitBrokenPad: boolean;
  elapsed: number;
  duration: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  targetRowIndex: number;
}

const MAX_LIVES = 3;
const COLS = 4;
const WATERFALL_INTERVAL = 25;
const FREEZE_DURATION = 5.0;
const BROKEN_PAD_SCORE_THRESHOLD = 4000;

export class GameScene extends Phaser.Scene {
  // Layout metrics
  private viewW = 1280;
  private viewH = 720;
  private riverLeft = 360;
  private riverRight = 920;
  private riverWidth = 560;
  private colSpacing = 128;
  private rowSpacing = 114;
  private frogAnchorY = 500;
  private padScale = 0.44;
  private frogScale = 0.34;

  // Game state
  private screen: GameScreen = 'title';
  private score = 0;
  private bestScore = 0;
  private lives = MAX_LIVES;
  private tier = 1;
  private hops = 0;
  private streak = 0;
  private goldenflies = 0;
  private freezeRemaining = 0;
  private brokenPadsAnnounced = false;
  private paused = false;

  // World scroll & frog state
  private worldY = 0;
  private targetWorldY = 0;
  private currentRowIndex = 0;
  private frogCol = 1;
  private activeHop: ActiveHop | null = null;
  private bufferedDir: HopDirection | null = null;
  private splashTimer = 0;
  private invulnTimer = 0;
  private graceTimer = 0;
  private startCooldown = 0;
  private riverScrollOffset = 0;
  private bankScrollOffset = 0;

  // Entities
  private pads: PadEntity[] = [];
  private highestRowSpawned = -1;
  private lastTargetCol = 1;

  // Background & environment
  private waterTile!: Phaser.GameObjects.TileSprite;
  private leftBankFill!: Phaser.GameObjects.Rectangle;
  private rightBankFill!: Phaser.GameObjects.Rectangle;
  private leftBankTile!: Phaser.GameObjects.TileSprite;
  private rightBankTile!: Phaser.GameObjects.TileSprite;
  private stormTint!: Phaser.GameObjects.Rectangle;
  private lightningOverlay!: Phaser.GameObjects.Rectangle;
  private rainGraphics!: Phaser.GameObjects.Graphics;
  private rippleGraphics!: Phaser.GameObjects.Graphics;
  private rainDrops: RainDrop[] = [];
  private surfaceRipples: SurfaceRipple[] = [];
  private lightningTimer = 8;
  private lightningFlash = 0;

  // Player visuals
  private frogShadow!: Phaser.GameObjects.Ellipse;
  private frogSprite!: Phaser.GameObjects.Sprite;

  // HUD & Overlays
  private hudContainer!: Phaser.GameObjects.Container;
  private livesContainer!: Phaser.GameObjects.Container;
  private livesBg!: Phaser.GameObjects.Graphics;
  private heartIcons: Phaser.GameObjects.Image[] = [];
  private scoreBg!: Phaser.GameObjects.Graphics;
  private scoreText!: Phaser.GameObjects.Text;
  private bestHudText!: Phaser.GameObjects.Text;
  private tierBadgeBg!: Phaser.GameObjects.Graphics;
  private tierBadgeText!: Phaser.GameObjects.Text;
  private freezeBadge!: Phaser.GameObjects.Container;
  private freezeBarFill!: Phaser.GameObjects.Rectangle;
  private freezeLabel!: Phaser.GameObjects.Text;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteBg!: Phaser.GameObjects.Graphics;
  private muteText!: Phaser.GameObjects.Text;
  private tapHintsContainer!: Phaser.GameObjects.Container;
  private leftHintText!: Phaser.GameObjects.Text;
  private rightHintText!: Phaser.GameObjects.Text;

  private titleOverlay!: Phaser.GameObjects.Container;
  private titleBestText!: Phaser.GameObjects.Text;
  private gameOverOverlay!: Phaser.GameObjects.Container;
  private goScoreText!: Phaser.GameObjects.Text;
  private goBestText!: Phaser.GameObjects.Text;
  private goDetailsText!: Phaser.GameObjects.Text;
  private goNewBestBadge!: Phaser.GameObjects.Text;

  // Input & lifecycle
  private prevGamepadLeft = false;
  private prevGamepadRight = false;
  private prevGamepadConfirm = false;
  private unsubscribeAutoSave: (() => void) | null = null;
  private resizeHandler: ((gameSize: Phaser.Structs.Size) => void) | null = null;

  constructor() {
    super('GameScene');
  }

  public init(): void {
    this.screen = 'title';
    this.score = 0;
    this.lives = MAX_LIVES;
    this.tier = 1;
    this.hops = 0;
    this.streak = 0;
    this.goldenflies = 0;
    this.freezeRemaining = 0;
    this.brokenPadsAnnounced = false;
    this.paused = false;
    this.worldY = 0;
    this.targetWorldY = 0;
    this.currentRowIndex = 0;
    this.frogCol = 1;
    this.activeHop = null;
    this.bufferedDir = null;
    this.splashTimer = 0;
    this.invulnTimer = 0;
    this.graceTimer = 0;
    this.pads = [];
    this.highestRowSpawned = -1;
    this.lastTargetCol = 1;
    this.rainDrops = [];
    this.surfaceRipples = [];
    this.lightningTimer = 7.5;
    this.lightningFlash = 0;
  }

  public create(): void {
    this.computeLayoutMetrics(this.scale.width, this.scale.height);

    this.createEnvironment();
    this.createFrog();
    this.spawnInitialRiver();
    this.createHud();
    this.createTitleOverlay();
    this.createGameOverOverlay();
    this.bindInputs();
    this.applyLayout();
    this.syncHud();

    // Hydrate saved state asynchronously without blocking boot
    loadBestScore().then((val) => {
      if (val > this.bestScore) {
        this.bestScore = val;
        this.syncHud();
        this.updateTitleBest();
      }
    });
    loadMutedSetting().then((muted) => {
      audio.setMuted(muted);
      this.updateMuteButton();
    });

    this.unsubscribeAutoSave = registerAutoSave(() => ({
      highScore: Math.max(this.bestScore, this.score),
      muted: audio.isMuted(),
    }));

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.computeLayoutMetrics(gameSize.width, gameSize.height);
      this.applyLayout();
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = null;
      }
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    });

    this.registerWindowGameHandle();
  }

  private computeLayoutMetrics(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(400, h);

    // River channel adapts smoothly from portrait phones to wide desktop screens
    const isPortrait = this.viewH > this.viewW * 1.05;
    this.riverWidth = isPortrait
      ? Phaser.Math.Clamp(this.viewW * 0.82, 290, 500)
      : Phaser.Math.Clamp(this.viewW * 0.52, 420, 580);
    this.riverLeft = (this.viewW - this.riverWidth) / 2;
    this.riverRight = this.riverLeft + this.riverWidth;
    this.colSpacing = this.riverWidth / (COLS + 0.35);
    this.rowSpacing = Phaser.Math.Clamp(this.viewH * 0.165, 92, 128);
    this.frogAnchorY = this.viewH * 0.71;

    // Proportional sprite scales based on lane width
    const desiredPadPx = Phaser.Math.Clamp(this.colSpacing * 0.86, 78, 118);
    this.padScale = desiredPadPx / 256; // 256px opaque diameter inside 512px frame
    this.frogScale = (desiredPadPx * 0.62) / 209; // 209px opaque width inside 512px frame
  }

  private colToX(col: number): number {
    const centerCol = (COLS - 1) / 2;
    return this.viewW / 2 + (col - centerCol) * this.colSpacing;
  }

  private rowToScreenY(rowIndex: number): number {
    return this.frogAnchorY - (rowIndex * this.rowSpacing - this.worldY);
  }

  private createEnvironment(): void {
    this.waterTile = this.add
      .tileSprite(0, 0, this.viewW, this.viewH, 'river_water')
      .setOrigin(0, 0)
      .setDepth(0);

    // Subtle darkened storm tint over water
    this.stormTint = this.add
      .rectangle(0, 0, this.viewW, this.viewH, 0x061b24, 0.24)
      .setOrigin(0, 0)
      .setDepth(1);

    this.rippleGraphics = this.add.graphics().setDepth(3);

    // Deep jungle-water backing outside the riverbank sprites on wide screens
    this.leftBankFill = this.add
      .rectangle(0, 0, 100, this.viewH, 0x0b333a, 1)
      .setOrigin(0, 0)
      .setDepth(4);
    this.rightBankFill = this.add
      .rectangle(this.viewW, 0, 100, this.viewH, 0x0b333a, 1)
      .setOrigin(1, 0)
      .setDepth(4);

    // Riverbank parallax strips
    this.leftBankTile = this.add
      .tileSprite(0, 0, 320, this.viewH, 'bank_left')
      .setOrigin(0, 0)
      .setDepth(5);
    this.rightBankTile = this.add
      .tileSprite(this.viewW, 0, 320, this.viewH, 'bank_left')
      .setOrigin(0, 0)
      .setFlipX(true)
      .setDepth(5);

    // Rainstorm streaks layer
    this.rainGraphics = this.add.graphics().setDepth(40);
    for (let i = 0; i < 65; i++) {
      this.rainDrops.push({
        x: Math.random() * this.viewW,
        y: Math.random() * this.viewH,
        len: 14 + Math.random() * 18,
        speed: 620 + Math.random() * 340,
        alpha: 0.18 + Math.random() * 0.28,
      });
    }

    // Lightning flash overlay
    this.lightningOverlay = this.add
      .rectangle(0, 0, this.viewW, this.viewH, 0xdff6ff, 0)
      .setOrigin(0, 0)
      .setDepth(42);
  }

  private createFrog(): void {
    this.frogShadow = this.add
      .ellipse(0, 0, 56, 36, 0x031217, 0.42)
      .setDepth(24);

    this.frogSprite = this.add
      .sprite(0, 0, 'frog_jump', 0)
      .setOrigin(0.5, 0.78)
      .setScale(this.frogScale)
      .setDepth(26);
  }

  private spawnInitialRiver(): void {
    this.clearPads();
    this.highestRowSpawned = -1;
    this.currentRowIndex = 0;
    this.frogCol = 1;
    this.lastTargetCol = 1;
    this.worldY = 0;
    this.targetWorldY = 0;

    // Spawn starting safe pad + 10 rows upstream
    for (let r = 0; r <= 10; r++) {
      this.spawnRow(r, r <= 5);
    }

    this.positionFrogOnCurrentPad();
  }

  private clearPads(): void {
    for (const p of this.pads) {
      p.sprite.destroy();
      p.shadow.destroy();
      p.ripple.destroy();
      p.brokenDecoy?.sprite.destroy();
      p.brokenDecoy?.shadow.destroy();
      p.flySprite?.destroy();
      p.flyGlow?.destroy();
      p.waterfallGroup?.destroy();
    }
    this.pads = [];
  }

  private spawnRow(rowIndex: number, immediateSettle = false): void {
    const prevTargetCol = this.lastTargetCol;
    let targetCol: number;
    if (rowIndex === 0) {
      targetCol = 1;
    } else {
      const prev = this.lastTargetCol;
      if (prev <= 0) {
        targetCol = 1;
      } else if (prev >= COLS - 1) {
        targetCol = COLS - 2;
      } else {
        targetCol = Math.random() < 0.5 ? prev - 1 : prev + 1;
      }
    }

    const rowTier = 1 + Math.floor(rowIndex / WATERFALL_INTERVAL);
    const isWaterfall = rowIndex > 0 && rowIndex % WATERFALL_INTERVAL === 0;

    // Decide if this pad is a Wind Drifter (starts at opposite adjacent column then glides into targetCol)
    const drifterChance =
      rowIndex < 5 || isWaterfall
        ? 0
        : Math.min(0.45, 0.16 + (rowTier - 1) * 0.08 + Math.min(0.12, rowIndex * 0.002));
    const canDriftOpposite =
      rowIndex > 0 &&
      prevTargetCol > 0 &&
      prevTargetCol < COLS - 1 &&
      Math.random() < drifterChance;

    const variant: PadVariant = canDriftOpposite
      ? 'drifter'
      : Math.random() < 0.25
        ? 'lotus'
        : 'normal';

    const frameIndex = variant === 'drifter' ? 2 : variant === 'lotus' ? 1 : 0;

    let startCol = targetCol;
    if (canDriftOpposite) {
      // Start on the opposite side of previous pad, then telegraph & glide across to targetCol
      startCol = targetCol < prevTargetCol ? prevTargetCol + 1 : prevTargetCol - 1;
    }

    const screenY = this.rowToScreenY(rowIndex);
    const shadow = this.add
      .ellipse(this.colToX(startCol) + 5, screenY + 7, 108, 96, 0x04151c, 0.36)
      .setDepth(10);

    // Glowing landing ripple marking the exact landing spot before leaves drift in
    const ripple = this.add
      .image(this.colToX(targetCol), screenY, 'glow_ring')
      .setDepth(9)
      .setAlpha(0)
      .setScale(0.7);

    const sprite = this.add
      .sprite(this.colToX(startCol), screenY, 'lily_pads', frameIndex)
      .setDepth(12)
      .setScale(this.padScale)
      .setRotation((Math.random() - 0.5) * 0.6);

    // Goldenfly spawn (~18% chance after row 2, never on row 0/1)
    const hasGoldenfly = rowIndex >= 3 && Math.random() < 0.18;
    let flySprite: Phaser.GameObjects.Sprite | undefined;
    let flyGlow: Phaser.GameObjects.Arc | undefined;
    if (hasGoldenfly) {
      flyGlow = this.add
        .circle(this.colToX(startCol), screenY - 12, 26, 0xffd859, 0.28)
        .setDepth(18);
      flySprite = this.add
        .sprite(this.colToX(startCol), screenY - 14, 'goldenfly_fly', 0)
        .setDepth(20)
        .setScale(0.24);
      flySprite.play('goldenfly_hover');
    }

    // Waterfall milestone whitewater band
    let waterfallGroup: Phaser.GameObjects.Container | undefined;
    if (isWaterfall) {
      waterfallGroup = this.createWaterfallBand(screenY);
    }

    const inFromSide = targetCol <= 1 ? -0.9 : 0.9;
    const initialDriftState: PadEntity['driftState'] = immediateSettle
      ? canDriftOpposite
        ? 'waiting_drift'
        : 'settled'
      : 'incoming';

    const pad: PadEntity = {
      rowIndex,
      prevTargetCol,
      startCol,
      targetCol,
      visualCol: initialDriftState === 'incoming' ? startCol + inFromSide : startCol,
      variant,
      driftState: initialDriftState,
      driftTimer: 0,
      inProgress: immediateSettle ? 1 : 0,
      inStartCol: startCol + inFromSide,
      inOffsetY: immediateSettle ? 0 : -44,
      hasGoldenfly,
      goldenflyCollected: false,
      isWaterfall,
      waterfallTriggered: false,
      dipAmount: 0,
      baseRotation: sprite.rotation,
      bobPhase: Math.random() * Math.PI * 2,
      sprite,
      shadow,
      ripple,
      flySprite,
      flyGlow,
      waterfallGroup,
    };

    // Once score >= 4000, spawn a broken lily pad on the opposite adjacent column
    // so the player must choose the safe pad (never replaces the guaranteed safe pad).
    if (
      this.score >= BROKEN_PAD_SCORE_THRESHOLD &&
      rowIndex > 0 &&
      !canDriftOpposite &&
      prevTargetCol > 0 &&
      prevTargetCol < COLS - 1
    ) {
      const brokenCol = targetCol < prevTargetCol ? prevTargetCol + 1 : prevTargetCol - 1;
      const brokenChance = Math.min(
        0.85,
        0.72 + Math.max(0, this.score - BROKEN_PAD_SCORE_THRESHOLD) * 0.00004
      );
      if (Math.random() < brokenChance) {
        this.attachBrokenDecoy(pad, brokenCol, immediateSettle);
      }
    }

    this.pads.push(pad);
    this.highestRowSpawned = rowIndex;
    this.lastTargetCol = targetCol;
  }

  private attachBrokenDecoy(pad: PadEntity, brokenCol: number, settled: boolean): void {
    if (pad.brokenDecoy) return;
    const screenY = this.rowToScreenY(pad.rowIndex);
    const inFromSide = brokenCol <= 1 ? -0.9 : 0.9;
    const startVisualCol = settled ? brokenCol : brokenCol + inFromSide;

    const shadow = this.add
      .ellipse(this.colToX(startVisualCol) + 5, screenY + 7, 102, 90, 0x04151c, 0.3)
      .setDepth(10);

    const baseRotation = (Math.random() - 0.5) * 0.9;
    const sprite = this.add
      .sprite(this.colToX(startVisualCol), screenY, 'lily_pads', 3)
      .setDepth(11)
      .setScale(this.padScale)
      .setRotation(baseRotation);

    pad.brokenDecoy = {
      col: brokenCol,
      visualCol: startVisualCol,
      inStartCol: brokenCol + inFromSide,
      baseRotation,
      wobblePhase: Math.random() * Math.PI * 2,
      broken: false,
      sprite,
      shadow,
    };
  }

  private populateUpcomingBrokenPads(): void {
    for (const p of this.pads) {
      if (
        p.rowIndex >= this.currentRowIndex + 1 &&
        !p.brokenDecoy &&
        p.variant !== 'drifter' &&
        p.prevTargetCol > 0 &&
        p.prevTargetCol < COLS - 1
      ) {
        const brokenCol = p.targetCol < p.prevTargetCol ? p.prevTargetCol + 1 : p.prevTargetCol - 1;
        const settled = p.driftState !== 'incoming';
        this.attachBrokenDecoy(p, brokenCol, settled);
      }
    }
  }

  private createWaterfallBand(y: number): Phaser.GameObjects.Container {
    const container = this.add.container(this.viewW / 2, y).setDepth(7);
    const bandW = this.riverWidth + 36;
    const foamBar = this.add.rectangle(0, 0, bandW, 38, 0xbef5ff, 0.36);
    const foamCore = this.add.rectangle(0, 0, bandW, 14, 0xffffff, 0.65);
    container.add([foamBar, foamCore]);

    const puffs = 10;
    for (let i = 0; i < puffs; i++) {
      const px = -bandW / 2 + (i + 0.5) * (bandW / puffs);
      const puff = this.add
        .image(px, (i % 2 === 0 ? -1 : 1) * 7, 'foam_puff')
        .setScale(0.9 + (i % 3) * 0.2)
        .setAlpha(0.75);
      container.add(puff);
    }

    const label = this.add
      .text(0, -28, '▼ WATERFALL DROP ▼', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '15px',
        color: '#e8fbff',
        stroke: '#0a3a4a',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    container.add(label);

    return container;
  }

  private createHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(60);

    // Top-Left: Lives pill
    this.livesContainer = this.add.container(18, 18);
    this.livesBg = this.add.graphics();
    this.livesContainer.add(this.livesBg);
    this.heartIcons = [];
    for (let i = 0; i < MAX_LIVES; i++) {
      const icon = this.add
        .image(26 + i * 36, 22, 'heart_leaf')
        .setScale(0.145)
        .setOrigin(0.5);
      this.heartIcons.push(icon);
      this.livesContainer.add(icon);
    }
    this.drawPill(this.livesBg, 0, 0, 124, 44, 22, 0x07232c, 0.82, 0x3ec4a8);
    this.hudContainer.add(this.livesContainer);

    // Top-Center: Score + Best + Tier badge
    this.scoreBg = this.add.graphics();
    this.hudContainer.add(this.scoreBg);

    this.scoreText = this.add
      .text(0, 0, '0', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '34px',
        color: '#ffffff',
        stroke: '#062029',
        strokeThickness: 6,
      })
      .setOrigin(0.5, 0);

    this.bestHudText = this.add
      .text(0, 0, 'BEST 0', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '13px',
        color: '#9cebd9',
        stroke: '#062029',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0);

    this.tierBadgeBg = this.add.graphics();
    this.tierBadgeText = this.add
      .text(0, 0, 'TIER 1', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '13px',
        color: '#ffe57f',
      })
      .setOrigin(0.5, 0.5);

    this.hudContainer.add([this.scoreText, this.bestHudText, this.tierBadgeBg, this.tierBadgeText]);

    // Goldenfly Drift Freeze Bar (hidden unless active)
    this.freezeBadge = this.add.container(0, 0).setVisible(false);
    const fBg = this.add.graphics();
    this.drawPill(fBg, -78, -12, 156, 24, 12, 0x382805, 0.88, 0xffd54f);
    this.freezeBarFill = this.add.rectangle(-70, 0, 140, 10, 0xffd54f, 0.95).setOrigin(0, 0.5);
    this.freezeLabel = this.add
      .text(0, 0, 'DRIFT FROZEN', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '12px',
        color: '#291a00',
      })
      .setOrigin(0.5);
    this.freezeBadge.add([fBg, this.freezeBarFill, this.freezeLabel]);
    this.hudContainer.add(this.freezeBadge);

    // Top-Right: Mute toggle button
    this.muteBtn = this.add.container(0, 0);
    this.muteBg = this.add.graphics();
    this.drawPill(this.muteBg, -22, -22, 44, 44, 22, 0x07232c, 0.85, 0x3ec4a8);
    this.muteText = this.add
      .text(0, 0, 'SFX', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '14px',
        color: '#c8fff0',
      })
      .setOrigin(0.5);
    const muteHit = this.add
      .zone(0, 0, 48, 48)
      .setInteractive({ useHandCursor: true });
    muteHit.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation();
      audio.unlockAndStartBgm();
      const muted = audio.toggleMute();
      saveMutedSetting(muted);
      this.updateMuteButton();
      if (!muted) audio.play('click');
    });
    this.muteBtn.add([this.muteBg, this.muteText, muteHit]);
    this.hudContainer.add(this.muteBtn);

    // Subtle bottom tap hints (fade out after first few hops)
    this.tapHintsContainer = this.add.container(0, 0).setDepth(55);
    this.leftHintText = this.add
      .text(0, 0, '◀  TAP LEFT', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '18px',
        color: '#bdf7eb',
        stroke: '#051c24',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setAlpha(0.75);
    this.rightHintText = this.add
      .text(0, 0, 'TAP RIGHT  ▶', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '18px',
        color: '#bdf7eb',
        stroke: '#051c24',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setAlpha(0.75);
    this.tapHintsContainer.add([this.leftHintText, this.rightHintText]);
    this.tapHintsContainer.setVisible(false);

    this.hudContainer.setScrollFactor(0, 0, true);
    this.hudContainer.setVisible(false);
  }

  private createTitleOverlay(): void {
    this.titleOverlay = this.add.container(0, 0).setDepth(80);

    const scrim = this.add.rectangle(0, 0, 2600, 2600, 0x04161e, 0.42);

    const cardW = 368;
    const cardH = 332;
    const cardBg = this.add.graphics();
    this.drawPill(cardBg, -cardW / 2, -cardH / 2, cardW, cardH, 28, 0x082730, 0.92, 0x4be0b0);

    const badgeText = this.add
      .text(0, -134, 'STORM RIVER ESCAPE', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '13px',
        color: '#ffe074',
        letterSpacing: 2,
      })
      .setOrigin(0.5);

    const titleText = this.add
      .text(0, -68, 'LEAP FROG\nRIVER', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '46px',
        color: '#7efca6',
        stroke: '#05211b',
        strokeThickness: 8,
        align: 'center',
        lineSpacing: -4,
      })
      .setOrigin(0.5);

    const subText = this.add
      .text(0, 18, 'Tap Left or Right to leap pad to pad.\nWatch glowing ripples & catch goldenflies!', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '14px',
        color: '#d4f7ef',
        align: 'center',
        lineSpacing: 4,
      })
      .setOrigin(0.5);

    this.titleBestText = this.add
      .text(0, 62, '', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '16px',
        color: '#ffe074',
      })
      .setOrigin(0.5);

    // Tactile Play Button
    const playBtn = this.createActionButton(0, 114, 210, 56, 'PLAY', 0x24b47e, 0x8ef7c0, () => {
      audio.unlockAndStartBgm();
      audio.play('click');
      this.startRun();
    });

    this.titleOverlay.add([scrim, cardBg, badgeText, titleText, subText, this.titleBestText, playBtn]);
    this.titleOverlay.setScrollFactor(0, 0, true);
  }

  private createGameOverOverlay(): void {
    this.gameOverOverlay = this.add.container(0, 0).setDepth(85).setVisible(false);

    const scrim = this.add.rectangle(0, 0, 2600, 2600, 0x041219, 0.56);

    const cardW = 350;
    const cardH = 310;
    const cardBg = this.add.graphics();
    this.drawPill(cardBg, -cardW / 2, -cardH / 2, cardW, cardH, 28, 0x08252f, 0.94, 0xff7b6b);

    const header = this.add
      .text(0, -112, 'SWEPT AWAY!', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '40px',
        color: '#ff8a75',
        stroke: '#2a0b09',
        strokeThickness: 7,
      })
      .setOrigin(0.5);

    this.goNewBestBadge = this.add
      .text(0, -72, '★ NEW BEST SCORE! ★', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '16px',
        color: '#ffe066',
      })
      .setOrigin(0.5)
      .setVisible(false);

    this.goScoreText = this.add
      .text(0, -34, 'SCORE  0', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '32px',
        color: '#ffffff',
        stroke: '#051e26',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    this.goBestText = this.add
      .text(0, 8, 'BEST  0', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '20px',
        color: '#9cebd9',
      })
      .setOrigin(0.5);

    this.goDetailsText = this.add
      .text(0, 44, 'Tier 1  •  0 Hops  •  0 Goldenflies', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '14px',
        color: '#bfe8df',
      })
      .setOrigin(0.5);

    const retryBtn = this.createActionButton(
      0,
      104,
      228,
      56,
      'PLAY AGAIN',
      0x24b47e,
      0x8ef7c0,
      () => {
        audio.unlockAndStartBgm();
        audio.play('click');
        this.startRun();
      }
    );

    this.gameOverOverlay.add([
      scrim,
      cardBg,
      header,
      this.goNewBestBadge,
      this.goScoreText,
      this.goBestText,
      this.goDetailsText,
      retryBtn,
    ]);
    this.gameOverOverlay.setScrollFactor(0, 0, true);
  }

  private createActionButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    fillColor: number,
    strokeColor: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const btn = this.add.container(x, y);
    const bg = this.add.graphics();
    this.drawPill(bg, -w / 2, -h / 2, w, h, h / 2, fillColor, 1, strokeColor);

    const text = this.add
      .text(0, 1, label, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '26px',
        color: '#ffffff',
        stroke: '#083a28',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    const hit = this.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
    hit.on('pointerover', () => btn.setScale(1.04));
    hit.on('pointerout', () => btn.setScale(1.0));
    hit.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation();
      btn.setScale(0.96);
      onClick();
    });

    btn.add([bg, text, hit]);
    return btn;
  }

  private drawPill(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    fill: number,
    alpha: number,
    stroke: number
  ): void {
    g.clear();
    g.fillStyle(fill, alpha);
    g.fillRoundedRect(x, y, w, h, r);
    g.lineStyle(2.5, stroke, 0.9);
    g.strokeRoundedRect(x, y, w, h, r);
  }

  private applyLayout(): void {
    const w = this.viewW;
    const h = this.viewH;

    this.waterTile.setSize(w, h);
    this.stormTint.setSize(w, h);
    this.lightningOverlay.setSize(w, h);

    // Position left & right lush banks cleanly framing the river channel
    const bankDisplayW = Math.max(140, Math.min(340, this.riverLeft + 95));
    this.leftBankFill.setPosition(0, 0).setSize(Math.max(0, this.riverLeft - 24), h);
    this.rightBankFill.setPosition(w, 0).setSize(Math.max(0, w - this.riverRight - 24), h);

    this.leftBankTile
      .setPosition(this.riverLeft - bankDisplayW + 96, 0)
      .setSize(bankDisplayW, h)
      .setTileScale(bankDisplayW / 1024, bankDisplayW / 1024);

    this.rightBankTile
      .setPosition(this.riverRight - 96, 0)
      .setSize(bankDisplayW, h)
      .setTileScale(bankDisplayW / 1024, bankDisplayW / 1024);

    // Update HUD positions with safe margins
    this.livesContainer.setPosition(16, 16);
    this.muteBtn.setPosition(w - 38, 38);

    const scorePlateW = Math.min(180, w * 0.34);
    this.drawPill(
      this.scoreBg,
      w / 2 - scorePlateW / 2,
      12,
      scorePlateW,
      70,
      18,
      0x07232c,
      0.82,
      0x3ec4a8
    );
    this.scoreText.setPosition(w / 2, 14);
    this.bestHudText.setPosition(w / 2, 60);

    this.drawPill(this.tierBadgeBg, w / 2 - 42, 86, 84, 24, 12, 0x0b3540, 0.88, 0xffd54f);
    this.tierBadgeText.setPosition(w / 2, 98);

    this.freezeBadge.setPosition(w / 2, 126);

    this.leftHintText.setPosition(Math.max(84, this.riverLeft + this.riverWidth * 0.22), h - 46);
    this.rightHintText.setPosition(Math.min(w - 84, this.riverRight - this.riverWidth * 0.22), h - 46);

    this.titleOverlay.setPosition(w / 2, h / 2);
    this.gameOverOverlay.setPosition(w / 2, h / 2);

    // Rescale pads & frog
    for (const p of this.pads) {
      p.sprite.setScale(this.padScale);
      const sx = this.colToX(p.visualCol);
      const sy = this.rowToScreenY(p.rowIndex) + p.inOffsetY;
      p.sprite.setPosition(sx, sy);
      p.shadow.setPosition(sx + 5, sy + 7);
      p.ripple.setPosition(this.colToX(p.targetCol), this.rowToScreenY(p.rowIndex));
      if (p.brokenDecoy && !p.brokenDecoy.broken) {
        p.brokenDecoy.sprite.setScale(this.padScale);
        const bx = this.colToX(p.brokenDecoy.visualCol);
        p.brokenDecoy.sprite.setPosition(bx, sy);
        p.brokenDecoy.shadow.setPosition(bx + 5, sy + 7);
      }
      if (p.flySprite) p.flySprite.setPosition(sx, sy - 14);
      if (p.flyGlow) p.flyGlow.setPosition(sx, sy - 12);
      if (p.waterfallGroup) p.waterfallGroup.setPosition(w / 2, this.rowToScreenY(p.rowIndex));
    }

    this.frogSprite.setScale(this.frogScale);
    if (!this.activeHop) {
      this.positionFrogOnCurrentPad();
    }
  }

  private bindInputs(): void {
    this.input.on(
      'pointerdown',
      (pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
        if (currentlyOver && currentlyOver.length > 0) return;
        if (this.screen !== 'playing' || this.paused || this.startCooldown > 0) return;
        // Ignore taps in top-right mute button region
        if (pointer.x > this.viewW - 72 && pointer.y < 72) return;
        audio.unlockAndStartBgm();
        const dir: HopDirection = pointer.x < this.viewW / 2 ? 'left' : 'right';
        this.commandHop(dir);
      }
    );

    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      const code = event.code;
      if (code === 'KeyM') {
        const muted = audio.toggleMute();
        saveMutedSetting(muted);
        this.updateMuteButton();
        return;
      }

      if (this.screen === 'title' || this.screen === 'gameover') {
        if (code === 'Space' || code === 'Enter') {
          audio.unlockAndStartBgm();
          audio.play('click');
          this.startRun();
        }
        return;
      }

      if (this.screen !== 'playing' || this.paused) return;

      if (code === 'ArrowLeft' || code === 'KeyA') {
        audio.unlockAndStartBgm();
        this.commandHop('left');
      } else if (code === 'ArrowRight' || code === 'KeyD') {
        audio.unlockAndStartBgm();
        this.commandHop('right');
      }
    });
  }

  public startRun(): void {
    this.screen = 'playing';
    this.score = 0;
    this.lives = MAX_LIVES;
    this.tier = 1;
    this.hops = 0;
    this.streak = 0;
    this.goldenflies = 0;
    this.freezeRemaining = 0;
    this.brokenPadsAnnounced = false;
    this.activeHop = null;
    this.bufferedDir = null;
    this.splashTimer = 0;
    this.invulnTimer = 0;
    this.graceTimer = 0.8;
    this.startCooldown = 0.16;

    this.titleOverlay.setVisible(false);
    this.gameOverOverlay.setVisible(false);
    this.hudContainer.setVisible(true);
    this.tapHintsContainer.setVisible(true);
    this.tapHintsContainer.setAlpha(1);

    this.spawnInitialRiver();
    this.syncHud();
  }

  public commandHop(dir: HopDirection): void {
    if (this.screen !== 'playing' || this.paused) return;
    if (this.splashTimer > 0) return;

    if (this.activeHop) {
      // Allow crisp input buffering in the last 40% of a successful hop
      if (!this.activeHop.isMiss && this.activeHop.elapsed >= this.activeHop.duration * 0.55) {
        this.bufferedDir = dir;
      }
      return;
    }

    const nextRow = this.currentRowIndex + 1;
    const nextPad = this.pads.find((p) => p.rowIndex === nextRow);
    if (!nextPad) return;

    // If next pad was somehow still drifting in or waiting, settle it immediately to its target
    if (nextPad.driftState === 'incoming' || nextPad.driftState === 'waiting_drift') {
      nextPad.driftState = 'settled';
      nextPad.visualCol = nextPad.targetCol;
      nextPad.inOffsetY = 0;
      if (nextPad.brokenDecoy && !nextPad.brokenDecoy.broken) {
        nextPad.brokenDecoy.visualCol = nextPad.brokenDecoy.col;
      }
    }

    const expectedDir: HopDirection = nextPad.targetCol < this.frogCol ? 'left' : 'right';
    const isMiss = dir !== expectedDir;

    const startX = this.frogSprite.x;
    const startY = this.frogSprite.y;

    let targetCol: number;
    if (!isMiss) {
      targetCol = nextPad.targetCol;
    } else {
      targetCol = dir === 'left' ? this.frogCol - 1 : this.frogCol + 1;
    }

    const hitBrokenPad = Boolean(
      isMiss &&
        nextPad.brokenDecoy &&
        !nextPad.brokenDecoy.broken &&
        nextPad.brokenDecoy.col === targetCol
    );

    const targetX = this.colToX(targetCol);
    const targetY = this.rowToScreenY(nextRow);

    this.activeHop = {
      dir,
      isMiss,
      hitBrokenPad,
      elapsed: 0,
      duration: isMiss ? 0.22 : 0.185,
      startX,
      startY,
      targetX,
      targetY,
      targetRowIndex: nextRow,
    };

    audio.play('boing', 0.08);
    this.frogSprite.setRotation(dir === 'left' ? -0.36 : 0.36);

    // Fade out tap hints once player starts hopping
    if (this.hops >= 2 && this.tapHintsContainer.visible) {
      this.tweens.add({
        targets: this.tapHintsContainer,
        alpha: 0,
        duration: 450,
        onComplete: () => this.tapHintsContainer.setVisible(false),
      });
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.pollGamepad();
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    if (this.paused) return;

    // River scroll speed scales smoothly with tier
    const baseScroll = this.screen === 'playing' ? 115 + (this.tier - 1) * 34 : 78;
    this.riverScrollOffset += baseScroll * dt;
    this.bankScrollOffset += baseScroll * 0.42 * dt;
    this.waterTile.tilePositionY = -this.riverScrollOffset;
    this.leftBankTile.tilePositionY = -this.bankScrollOffset;
    this.rightBankTile.tilePositionY = -this.bankScrollOffset;

    this.updateRainAndLightning(dt);
    this.updateSurfaceRipples(dt);

    if (this.screen !== 'playing') {
      // Gentle idle animation on title/gameover
      this.updatePadsVisuals(dt, false);
      this.positionFrogOnCurrentPad();
      return;
    }

    // Drift freeze timer
    if (this.freezeRemaining > 0) {
      this.freezeRemaining = Math.max(0, this.freezeRemaining - dt);
      this.syncFreezeHud();
    }

    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      this.frogSprite.setAlpha(Math.sin(this.invulnTimer * 28) > 0 ? 1 : 0.45);
      if (this.invulnTimer === 0) this.frogSprite.setAlpha(1);
    }

    if (this.graceTimer > 0) {
      this.graceTimer = Math.max(0, this.graceTimer - dt);
    }
    if (this.startCooldown > 0) {
      this.startCooldown = Math.max(0, this.startCooldown - dt);
    }

    // Handle splash recovery pause
    if (this.splashTimer > 0) {
      this.splashTimer = Math.max(0, this.splashTimer - dt);
      this.updatePadsVisuals(dt, true);
      if (this.splashTimer === 0) {
        this.respawnOnSafePad();
      }
      return;
    }

    // Continuous river current pulls pads slowly downward (escalates with tier & score)
    if (this.graceTimer <= 0 && this.hops > 0) {
      const currentPull = 34 + (this.tier - 1) * 16 + Math.min(28, this.hops * 0.35);
      this.worldY -= currentPull * dt;
      this.targetWorldY = Math.max(this.targetWorldY - currentPull * dt, this.worldY);
    }

    // Smooth camera catch-up when hopping forward
    const catchup = this.targetWorldY - this.worldY;
    if (catchup > 0.5) {
      this.worldY += catchup * Math.min(1, dt * 11);
    }

    // Update active hop arc
    if (this.activeHop) {
      this.updateActiveHop(dt);
    } else {
      this.positionFrogOnCurrentPad();
      // Check if river swept the frog off the bottom edge
      if (this.frogSprite.y > this.viewH + 34 && this.invulnTimer <= 0) {
        this.triggerSplashPenalty(this.frogSprite.x, this.viewH - 24);
      }
    }

    // Spawn ahead and cull behind
    while (this.highestRowSpawned < this.currentRowIndex + 10) {
      this.spawnRow(this.highestRowSpawned + 1, false);
    }
    this.cullOldPads();
    this.updatePadsVisuals(dt, true);
  }

  private updateActiveHop(dt: number): void {
    const hop = this.activeHop;
    if (!hop) return;

    hop.elapsed += dt;
    const t = Math.min(1, hop.elapsed / hop.duration);
    const easeT = 1 - (1 - t) * (1 - t);

    // Keep targetY synced with live scrolling
    const liveTargetY = this.rowToScreenY(hop.targetRowIndex);
    const curX = Phaser.Math.Linear(hop.startX, hop.targetX, easeT);
    const curY = Phaser.Math.Linear(hop.startY, liveTargetY, easeT);
    const arcHeight = Math.sin(Math.PI * t) * 52;

    this.frogSprite.setPosition(curX, curY - arcHeight);
    this.frogShadow.setPosition(curX + 6, curY + 8);
    this.frogShadow.setScale(1 - Math.sin(Math.PI * t) * 0.35);
    this.frogShadow.setAlpha(0.42 - Math.sin(Math.PI * t) * 0.22);

    const scaleBoost = 1 + Math.sin(Math.PI * t) * 0.24;
    this.frogSprite.setScale(this.frogScale * scaleBoost);

    // Sync leap spritesheet frame cleanly with hop progress
    let frame = 0;
    if (t < 0.16) frame = 2;
    else if (t < 0.32) frame = 4;
    else if (t < 0.62) frame = 6;
    else if (t < 0.82) frame = 10;
    else frame = 13;
    this.frogSprite.setFrame(frame);

    if (t >= 1) {
      this.activeHop = null;
      this.frogSprite.setFrame(0);
      this.frogSprite.setRotation(0);
      this.frogSprite.setScale(this.frogScale);
      this.frogShadow.setScale(1).setAlpha(0.42);

      if (hop.isMiss) {
        if (hop.hitBrokenPad) {
          const hitPad = this.pads.find((p) => p.rowIndex === hop.targetRowIndex);
          if (hitPad?.brokenDecoy && !hitPad.brokenDecoy.broken) {
            this.shatterBrokenPad(hitPad.brokenDecoy, hop.targetX, liveTargetY);
          }
          this.triggerSplashPenalty(hop.targetX, liveTargetY, 'CRACK! -1 LIFE');
        } else {
          this.triggerSplashPenalty(hop.targetX, liveTargetY);
        }
      } else {
        this.completeSuccessfulHop(hop.targetRowIndex);
      }
    }
  }

  private shatterBrokenPad(decoy: BrokenPadDecoy, x: number, y: number): void {
    decoy.broken = true;
    audio.play('crack', 0.08);
    decoy.shadow.setVisible(false);

    // Burst of torn leaf shards scattering across the water
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.45;
      const dist = 34 + Math.random() * 48;
      const shard = this.add
        .image(x, y, 'leaf_shard')
        .setDepth(31)
        .setScale(0.45 + Math.random() * 0.45)
        .setRotation(Math.random() * Math.PI * 2);

      this.tweens.add({
        targets: shard,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist + 14,
        rotation: shard.rotation + (Math.random() > 0.5 ? 2.6 : -2.6),
        scale: 0.08,
        alpha: 0,
        duration: 340 + Math.random() * 140,
        ease: 'Quad.easeOut',
        onComplete: () => shard.destroy(),
      });
    }

    // Broken pad rapidly crumbles and sinks beneath the surface
    this.tweens.add({
      targets: decoy.sprite,
      scale: this.padScale * 0.3,
      alpha: 0,
      rotation: decoy.sprite.rotation + (Math.random() > 0.5 ? 0.9 : -0.9),
      y: decoy.sprite.y + 18,
      duration: 240,
      ease: 'Quad.easeIn',
      onComplete: () => decoy.sprite.setVisible(false),
    });
  }

  private completeSuccessfulHop(rowIndex: number): void {
    const pad = this.pads.find((p) => p.rowIndex === rowIndex);
    if (!pad) return;

    this.currentRowIndex = rowIndex;
    this.frogCol = pad.targetCol;
    this.hops += 1;
    this.streak += 1;

    // Advance targetWorldY so frog stays near frogAnchorY
    this.targetWorldY = Math.max(this.targetWorldY, rowIndex * this.rowSpacing);

    // Leaf dip & water droplet burst
    pad.dipAmount = 1.0;
    const px = this.colToX(pad.visualCol);
    const py = this.rowToScreenY(pad.rowIndex);
    this.spawnWaterDroplets(px, py, 9, 0x9ef7ff);
    this.addSurfaceRipple(px, py, 24, 72, 0x8efce8);
    audio.play('land', 0.08);

    // Score gain
    const hopPoints = 10 + Math.min(20, Math.floor(this.streak / 5) * 2);
    this.addScore(hopPoints);

    // Check Goldenfly pickup
    if (pad.hasGoldenfly && !pad.goldenflyCollected) {
      pad.goldenflyCollected = true;
      pad.flySprite?.destroy();
      pad.flyGlow?.destroy();
      pad.flySprite = undefined;
      pad.flyGlow = undefined;

      this.goldenflies += 1;
      this.freezeRemaining = FREEZE_DURATION;
      this.addScore(50);
      audio.play('goldenfly');
      this.spawnGoldenSparkles(px, py - 10, 16);
      this.spawnFloatingText(px, py - 34, '+50 DRIFT FREEZE!', '#ffe066', '22px');
      this.syncFreezeHud();
    }

    // Check Waterfall Drop milestone
    if (pad.isWaterfall && !pad.waterfallTriggered) {
      pad.waterfallTriggered = true;
      this.tier += 1;
      this.addScore(100);
      audio.play('waterfall');
      this.cameras.main.shake(260, 0.008);
      this.spawnWaterfallRush();
      this.spawnFloatingText(
        this.viewW / 2,
        this.viewH * 0.34,
        `WATERFALL DROP!\nTIER ${this.tier}  +100`,
        '#c8fbff',
        '32px'
      );
    }

    this.syncHud();
    this.positionFrogOnCurrentPad();

    // Execute buffered hop if queued
    if (this.bufferedDir) {
      const nextDir = this.bufferedDir;
      this.bufferedDir = null;
      this.commandHop(nextDir);
    }
  }

  private triggerSplashPenalty(x: number, y: number, labelText = 'SPLASH! -1 LIFE'): void {
    this.lives = Math.max(0, this.lives - 1);
    this.streak = 0;
    this.bufferedDir = null;
    this.activeHop = null;

    audio.play('splash');
    this.cameras.main.shake(240, 0.011);
    this.spawnWaterDroplets(x, y, 20, 0xd8fcff);
    this.addSurfaceRipple(x, y, 16, 98, 0xffffff);
    this.addSurfaceRipple(x, y, 8, 66, 0x8efce8);

    this.frogSprite.setVisible(false);
    this.frogShadow.setVisible(false);

    this.spawnFloatingText(x, Math.max(120, y - 28), labelText, '#ff8a75', '24px');
    this.syncHud();

    if (this.lives <= 0) {
      this.splashTimer = 0;
      this.triggerGameOver();
    } else {
      this.splashTimer = 0.36;
    }
  }

  private respawnOnSafePad(): void {
    // Re-center current pad smoothly at anchor height so player has a fair reset
    this.targetWorldY = this.currentRowIndex * this.rowSpacing;
    this.worldY = this.targetWorldY;
    this.invulnTimer = 1.4;
    this.graceTimer = 0.7;

    this.frogSprite.setVisible(true);
    this.frogShadow.setVisible(true);
    this.frogSprite.setFrame(0).setRotation(0).setScale(this.frogScale);
    this.positionFrogOnCurrentPad();

    this.addSurfaceRipple(this.frogSprite.x, this.frogSprite.y, 18, 68, 0x7efca6);
  }

  private triggerGameOver(): void {
    this.screen = 'gameover';
    audio.play('gameover');

    const isNewBest = this.score > this.bestScore;
    if (isNewBest) {
      this.bestScore = this.score;
      saveBestScore(this.bestScore);
    }

    this.goNewBestBadge.setVisible(isNewBest && this.score > 0);
    this.goScoreText.setText(`SCORE  ${this.score}`);
    this.goBestText.setText(`BEST  ${this.bestScore}`);
    this.goDetailsText.setText(
      `Tier ${this.tier}  •  ${this.hops} Hops  •  ${this.goldenflies} Goldenflies`
    );

    this.hudContainer.setVisible(false);
    this.tapHintsContainer.setVisible(false);
    this.gameOverOverlay.setVisible(true);
    this.gameOverOverlay.setAlpha(0.2);
    this.tweens.add({
      targets: this.gameOverOverlay,
      alpha: 1,
      duration: 150,
    });
  }

  private addScore(points: number): void {
    this.score += points;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      saveBestScore(this.bestScore);
    }
    this.checkBrokenPadThreshold();
  }

  private checkBrokenPadThreshold(): void {
    if (this.score >= BROKEN_PAD_SCORE_THRESHOLD && !this.brokenPadsAnnounced) {
      this.brokenPadsAnnounced = true;
      this.populateUpcomingBrokenPads();
      if (this.screen === 'playing') {
        this.spawnFloatingText(
          this.viewW / 2,
          this.viewH * 0.34,
          'WATCH OUT!\nBROKEN PADS AHEAD!',
          '#ffd166',
          '28px'
        );
      }
    }
  }

  private updatePadsVisuals(dt: number, activePlay: boolean): void {
    const frozen = this.freezeRemaining > 0;
    const nowSec = this.time.now / 1000;

    for (const p of this.pads) {
      const distAhead = p.rowIndex - this.currentRowIndex;
      const baseScreenY = this.rowToScreenY(p.rowIndex);

      // 1. Distant leaf drift-in with glowing landing ripple
      if (p.driftState === 'incoming') {
        if (distAhead <= 5.8 || !activePlay) {
          p.inProgress = Math.min(1, p.inProgress + dt * 2.2);
          const ease = 1 - Math.pow(1 - p.inProgress, 3);
          p.visualCol = Phaser.Math.Linear(p.inStartCol, p.startCol, ease);
          p.inOffsetY = Phaser.Math.Linear(-44, 0, ease);

          // Soft glowing landing ripple marks the landing spot just before leaf settles
          const pulse = 0.72 + Math.sin(nowSec * 9 + p.rowIndex) * 0.14;
          p.ripple.setPosition(this.colToX(p.startCol), baseScreenY);
          p.ripple.setScale(pulse * (this.padScale * 1.95));
          p.ripple.setAlpha((1 - p.inProgress) * 0.85);

          if (p.inProgress >= 1) {
            p.visualCol = p.startCol;
            p.inOffsetY = 0;
            p.ripple.setAlpha(0);
            p.driftState = p.variant === 'drifter' ? 'waiting_drift' : 'settled';
          }
        } else {
          // Far upstream: show soft glowing landing ripple preview
          p.ripple.setPosition(this.colToX(p.startCol), baseScreenY);
          p.ripple.setScale((0.68 + Math.sin(nowSec * 7 + p.rowIndex) * 0.1) * (this.padScale * 1.9));
          p.ripple.setAlpha(0.55);
        }
      }

      // 2. Wind-drifting pads: telegraph rustle + glowing ripple, then smooth glide
      if (activePlay && p.variant === 'drifter') {
        if (frozen && (p.driftState === 'waiting_drift' || p.driftState === 'telegraph' || p.driftState === 'gliding')) {
          // Freeze drift in place & lock targetCol to the closer valid column
          p.targetCol = Math.round(p.visualCol);
          p.visualCol = p.targetCol;
          p.driftState = 'settled';
          p.ripple.setAlpha(0);
        } else if (p.driftState === 'waiting_drift' && distAhead <= 3.3 && distAhead > 1.0) {
          p.driftState = 'telegraph';
          p.driftTimer = 0;
          audio.play('rustle', 0.1);
          this.addSurfaceRipple(this.colToX(p.visualCol), baseScreenY, 20, 62, 0x9cf7e8);
        } else if (p.driftState === 'telegraph') {
          p.driftTimer += dt;
          // Show glowing ripple at destination column so player can anticipate the glide!
          const pulse = 0.78 + Math.sin(nowSec * 14) * 0.14;
          p.ripple.setPosition(this.colToX(p.targetCol), baseScreenY);
          p.ripple.setScale(pulse * (this.padScale * 2.0));
          p.ripple.setAlpha(0.9);
          p.ripple.setTint(0xffe97d);

          if (p.driftTimer >= 0.36) {
            p.driftState = 'gliding';
            p.driftTimer = 0;
          }
        } else if (p.driftState === 'gliding') {
          p.driftTimer += dt;
          const gT = Math.min(1, p.driftTimer / 0.34);
          const easeG = gT < 0.5 ? 2 * gT * gT : 1 - Math.pow(-2 * gT + 2, 2) / 2;
          p.visualCol = Phaser.Math.Linear(p.startCol, p.targetCol, easeG);
          p.ripple.setPosition(this.colToX(p.targetCol), baseScreenY);
          p.ripple.setAlpha((1 - gT) * 0.85);
          if (gT >= 1) {
            p.visualCol = p.targetCol;
            p.driftState = 'settled';
            p.ripple.setAlpha(0);
            p.ripple.clearTint();
          }
        }
      }

      // Dip recovery & gentle water bobbing
      if (p.dipAmount > 0) {
        p.dipAmount = Math.max(0, p.dipAmount - dt * 5.2);
      }

      const rustleJitter =
        p.driftState === 'telegraph' ? Math.sin(nowSec * 52) * 5.5 : 0;
      const bobY = Math.sin(nowSec * 3.1 + p.bobPhase) * 2.5;
      const dipScale = 1 - Math.sin(p.dipAmount * Math.PI) * 0.12;

      const sx = this.colToX(p.visualCol) + rustleJitter;
      const sy = baseScreenY + p.inOffsetY + bobY;

      p.sprite.setPosition(sx, sy);
      p.sprite.setScale(this.padScale * dipScale);
      p.sprite.setRotation(
        p.baseRotation + (p.driftState === 'telegraph' ? Math.sin(nowSec * 42) * 0.14 : Math.sin(nowSec * 1.6 + p.bobPhase) * 0.04)
      );

      // Golden frost tint when drift-freeze is active on drifter pads
      if (frozen && p.variant === 'drifter') {
        p.sprite.setTint(0xfff1a8);
      } else {
        p.sprite.clearTint();
      }

      p.shadow.setPosition(sx + 5, sy + 7);
      p.shadow.setScale(dipScale);

      if (p.brokenDecoy && !p.brokenDecoy.broken) {
        const d = p.brokenDecoy;
        if (p.driftState === 'incoming') {
          const ease = 1 - Math.pow(1 - p.inProgress, 3);
          d.visualCol = Phaser.Math.Linear(d.inStartCol, d.col, ease);
        } else {
          d.visualCol = d.col;
        }
        const wobbleX = Math.sin(nowSec * 7.5 + d.wobblePhase) * 2.4;
        const sinkBob = Math.sin(nowSec * 5.2 + d.wobblePhase) * 3.2 + 2.5;
        const bx = this.colToX(d.visualCol) + wobbleX;
        const by = baseScreenY + p.inOffsetY + sinkBob;
        const sinkScale = 0.96 + Math.sin(nowSec * 4.6 + d.wobblePhase) * 0.03;

        d.sprite.setPosition(bx, by);
        d.sprite.setScale(this.padScale * sinkScale);
        d.sprite.setRotation(d.baseRotation + Math.sin(nowSec * 6.8 + d.wobblePhase) * 0.085);
        d.sprite.setAlpha(0.88 + Math.sin(nowSec * 5.6 + d.wobblePhase) * 0.08);
        d.shadow.setPosition(bx + 4, by + 6);
        d.shadow.setScale(sinkScale);
      }

      if (p.flySprite && p.flyGlow && !p.goldenflyCollected) {
        const hoverY = sy - 16 + Math.sin(nowSec * 6.5 + p.bobPhase) * 5;
        const hoverX = sx + Math.cos(nowSec * 3.8 + p.bobPhase) * 7;
        p.flySprite.setPosition(hoverX, hoverY);
        p.flyGlow.setPosition(hoverX, hoverY + 2);
        p.flyGlow.setScale(0.92 + Math.sin(nowSec * 8) * 0.14);
      }

      if (p.waterfallGroup) {
        p.waterfallGroup.setPosition(this.viewW / 2, baseScreenY + 18);
      }
    }
  }

  private positionFrogOnCurrentPad(): void {
    const pad = this.pads.find((p) => p.rowIndex === this.currentRowIndex);
    if (!pad) return;
    const fx = pad.sprite.x;
    const fy = pad.sprite.y + 8;
    this.frogSprite.setPosition(fx, fy);
    this.frogShadow.setPosition(fx + 5, fy + 4);
  }

  private cullOldPads(): void {
    const minKeepRow = this.currentRowIndex - 4;
    while (this.pads.length > 0 && this.pads[0].rowIndex < minKeepRow) {
      const old = this.pads.shift()!;
      old.sprite.destroy();
      old.shadow.destroy();
      old.ripple.destroy();
      old.brokenDecoy?.sprite.destroy();
      old.brokenDecoy?.shadow.destroy();
      old.flySprite?.destroy();
      old.flyGlow?.destroy();
      old.waterfallGroup?.destroy();
    }
  }

  private updateRainAndLightning(dt: number): void {
    const g = this.rainGraphics;
    g.clear();

    const windX = -135 - (this.tier - 1) * 18;
    for (const drop of this.rainDrops) {
      drop.x += windX * dt;
      drop.y += drop.speed * dt;
      if (drop.y > this.viewH + 24) {
        drop.y = -20 - Math.random() * 60;
        drop.x = Math.random() * (this.viewW + 180);
        // Occasional raindrop ring on the water surface
        if (Math.random() < 0.08 && drop.x > this.riverLeft && drop.x < this.riverRight) {
          this.addSurfaceRipple(drop.x, Math.random() * this.viewH, 4, 24, 0x9ce8f5);
        }
      }
      if (drop.x < -40) {
        drop.x = this.viewW + 40;
      }

      g.lineStyle(1.5, 0xc8f4ff, drop.alpha);
      g.beginPath();
      g.moveTo(drop.x, drop.y);
      g.lineTo(drop.x + windX * 0.022, drop.y + drop.len);
      g.strokePath();
    }

    // Periodic dramatic rainstorm lightning flashes
    this.lightningTimer -= dt;
    if (this.lightningTimer <= 0) {
      this.lightningTimer = 9 + Math.random() * 8;
      this.lightningFlash = 0.52;
      if (this.screen === 'playing') {
        audio.play('thunder', 0.06);
      }
    }

    if (this.lightningFlash > 0) {
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 1.65);
      // Subtle double-flicker feel
      const flicker = this.lightningFlash > 0.25 && this.lightningFlash < 0.34 ? 0.14 : this.lightningFlash;
      this.lightningOverlay.setAlpha(flicker);
    } else if (this.lightningOverlay.alpha > 0) {
      this.lightningOverlay.setAlpha(0);
    }
  }

  private addSurfaceRipple(
    x: number,
    y: number,
    startRadius: number,
    maxRadius: number,
    color: number
  ): void {
    if (this.surfaceRipples.length > 28) {
      this.surfaceRipples.shift();
    }
    this.surfaceRipples.push({
      x,
      y,
      radius: startRadius,
      maxRadius,
      alpha: 0.72,
      color,
    });
  }

  private updateSurfaceRipples(dt: number): void {
    const g = this.rippleGraphics;
    g.clear();
    const scrollShift = (this.screen === 'playing' ? 115 + (this.tier - 1) * 34 : 78) * dt * 0.5;

    for (let i = this.surfaceRipples.length - 1; i >= 0; i--) {
      const r = this.surfaceRipples[i];
      r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 4.5) + dt * 28;
      r.y += scrollShift;
      r.alpha -= dt * 1.15;
      if (r.alpha <= 0.02 || r.radius >= r.maxRadius) {
        this.surfaceRipples.splice(i, 1);
        continue;
      }
      g.lineStyle(2.5, r.color, r.alpha);
      g.strokeCircle(r.x, r.y, r.radius);
    }
  }

  private spawnWaterDroplets(x: number, y: number, count: number, tint: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = 28 + Math.random() * 44;
      const drop = this.add
        .image(x, y, 'water_drop')
        .setDepth(32)
        .setTint(tint)
        .setScale(0.55 + Math.random() * 0.55);

      this.tweens.add({
        targets: drop,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        scale: 0.1,
        alpha: 0,
        duration: 280 + Math.random() * 140,
        ease: 'Quad.easeOut',
        onComplete: () => drop.destroy(),
      });
    }
  }

  private spawnGoldenSparkles(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const dist = 36 + Math.random() * 54;
      const spark = this.add
        .image(x, y, 'gold_sparkle')
        .setDepth(35)
        .setScale(0.7 + Math.random() * 0.6);

      this.tweens.add({
        targets: spark,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist - 14,
        scale: 0,
        alpha: 0,
        duration: 420 + Math.random() * 180,
        ease: 'Cubic.easeOut',
        onComplete: () => spark.destroy(),
      });
    }
  }

  private spawnWaterfallRush(): void {
    for (let i = 0; i < 22; i++) {
      const px = this.riverLeft + Math.random() * this.riverWidth;
      const py = -20 - Math.random() * 140;
      const puff = this.add
        .image(px, py, 'foam_puff')
        .setDepth(36)
        .setScale(0.8 + Math.random() * 1.1)
        .setAlpha(0.8);

      this.tweens.add({
        targets: puff,
        y: this.viewH + 80,
        alpha: 0,
        duration: 620 + Math.random() * 260,
        ease: 'Quad.easeIn',
        onComplete: () => puff.destroy(),
      });
    }
  }

  private spawnFloatingText(
    x: number,
    y: number,
    text: string,
    color: string,
    fontSize: string
  ): void {
    const label = this.add
      .text(x, y, text, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize,
        color,
        stroke: '#051c24',
        strokeThickness: 6,
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(70);

    this.tweens.add({
      targets: label,
      y: y - 54,
      alpha: 0,
      duration: 900,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  private syncHud(): void {
    this.scoreText.setText(`${this.score}`);
    this.bestHudText.setText(`BEST ${this.bestScore}`);
    this.tierBadgeText.setText(`TIER ${this.tier}`);

    for (let i = 0; i < MAX_LIVES; i++) {
      const alive = i < this.lives;
      this.heartIcons[i].setAlpha(alive ? 1 : 0.22);
      if (alive) {
        this.heartIcons[i].clearTint();
      } else {
        this.heartIcons[i].setTint(0x223840);
      }
    }

    this.syncFreezeHud();
  }

  private syncFreezeHud(): void {
    if (this.freezeRemaining > 0 && this.screen === 'playing') {
      this.freezeBadge.setVisible(true);
      const pct = Phaser.Math.Clamp(this.freezeRemaining / FREEZE_DURATION, 0, 1);
      this.freezeBarFill.setDisplaySize(140 * pct, 10);
    } else {
      this.freezeBadge.setVisible(false);
    }
  }

  private updateTitleBest(): void {
    if (this.bestScore > 0) {
      this.titleBestText.setText(`BEST SCORE: ${this.bestScore}`);
    } else {
      this.titleBestText.setText('');
    }
  }

  private updateMuteButton(): void {
    const muted = audio.isMuted();
    this.muteText.setText(muted ? 'OFF' : 'SFX');
    this.muteText.setColor(muted ? '#ff9e8f' : '#c8fff0');
  }

  private pollGamepad(): void {
    if (!navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    let pad: Gamepad | null = null;
    for (let i = 0; i < pads.length; i++) {
      if (pads[i]) {
        pad = pads[i];
        break;
      }
    }
    if (!pad) return;

    const axisX = pad.axes[0] ?? 0;
    const leftPressed = Boolean(pad.buttons[14]?.pressed) || axisX < -0.5;
    const rightPressed = Boolean(pad.buttons[15]?.pressed) || axisX > 0.5;
    const confirmPressed = Boolean(pad.buttons[0]?.pressed || pad.buttons[9]?.pressed);

    if (this.screen === 'playing' && !this.paused) {
      if (leftPressed && !this.prevGamepadLeft) {
        audio.unlockAndStartBgm();
        this.commandHop('left');
      }
      if (rightPressed && !this.prevGamepadRight) {
        audio.unlockAndStartBgm();
        this.commandHop('right');
      }
    } else if (confirmPressed && !this.prevGamepadConfirm) {
      audio.unlockAndStartBgm();
      audio.play('click');
      this.startRun();
    }

    this.prevGamepadLeft = leftPressed;
    this.prevGamepadRight = rightPressed;
    this.prevGamepadConfirm = confirmPressed;
  }

  private getNextPadDir(): HopDirection {
    const nextPad = this.pads.find((p) => p.rowIndex === this.currentRowIndex + 1);
    if (!nextPad) return 'right';
    return nextPad.targetCol < this.frogCol ? 'left' : 'right';
  }

  private nextRowHasBrokenPad(): boolean {
    const nextPad = this.pads.find((p) => p.rowIndex === this.currentRowIndex + 1);
    return Boolean(nextPad?.brokenDecoy && !nextPad.brokenDecoy.broken);
  }

  private registerWindowGameHandle(): void {
    const scene = this;
    window.game = {
      get state(): GameStateSnapshot {
        return {
          screen: scene.screen,
          score: scene.score,
          bestScore: scene.bestScore,
          lives: scene.lives,
          maxLives: MAX_LIVES,
          tier: scene.tier,
          hops: scene.hops,
          goldenflies: scene.goldenflies,
          freezeRemaining: Number(scene.freezeRemaining.toFixed(2)),
          nextPadDir: scene.getNextPadDir(),
          nextRowHasBrokenPad: scene.nextRowHasBrokenPad(),
          player: {
            x: Math.round(scene.frogSprite?.x ?? 0),
            y: Math.round(scene.frogSprite?.y ?? 0),
            col: scene.frogCol,
            isHopping: Boolean(scene.activeHop),
          },
        };
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause(): void {
        scene.paused = true;
      },
      resume(): void {
        scene.paused = false;
      },
      startGame(): void {
        scene.startRun();
      },
      hop(dir: HopDirection): void {
        scene.commandHop(dir);
      },
      setScore(score: number): void {
        scene.score = Math.max(0, Math.floor(score));
        scene.checkBrokenPadThreshold();
        scene.syncHud();
      },
    };
  }
}
