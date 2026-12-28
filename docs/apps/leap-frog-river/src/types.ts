export type GameScreen = 'title' | 'playing' | 'gameover';
export type HopDirection = 'left' | 'right';
export type PadVariant = 'normal' | 'lotus' | 'drifter';

export interface PlayerSnapshot {
  x: number;
  y: number;
  col: number;
  isHopping: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  bestScore: number;
  lives: number;
  maxLives: number;
  tier: number;
  hops: number;
  goldenflies: number;
  freezeRemaining: number;
  nextPadDir: HopDirection;
  nextRowHasBrokenPad: boolean;
  player: PlayerSnapshot;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  hop(dir: HopDirection): void;
  setScore(score: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        clear(): Promise<void>;
        keys(): Promise<string[]>;
        onAutoSave(
          callback: (reason: string) => Record<string, unknown> | unknown | void,
          options?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: unknown;
      multiplayer?: unknown;
    };
  }
}
