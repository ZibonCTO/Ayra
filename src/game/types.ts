export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'ROUND_SUMMARY' | 'GAME_OVER';

export type Language = 'bn' | 'en';

export type OutfitId = 'coral' | 'sky' | 'sunflower' | 'emerald';

export type EntityKind =
  | 'tiger'
  | 'lion'
  | 'food_apple'
  | 'food_carrot'
  | 'food_milk'
  | 'food_banana'
  | 'food_egg'
  | 'positive_book'
  | 'positive_water'
  | 'positive_smile'
  | 'positive_clean'
  | 'heart'
  | 'coin'
  | 'neg_junk'
  | 'neg_trash'
  | 'neg_smoke';

export interface WorldEntity {
  id: number;
  kind: EntityKind;
  x: number;
  y: number;
  baseY: number;
  width: number;
  height: number;
  vx: number;
  bobPhase: number;
  passed: boolean;
  collected: boolean;
  cleared: boolean;
  /** Used for animals to show alert animation */
  spotted?: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  shape?: 'circle' | 'star' | 'heart';
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  subText?: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface PlayerActor {
  x: number;
  y: number;
  vy: number;
  width: number;
  height: number;
  isGrounded: boolean;
  jumpsRemaining: number;
  scaleX: number;
  scaleY: number;
  runCycle: number;
  invincibleTimer: number;
  sweepTimer: number;
  sweepCooldown: number;
  coyoteTimer: number;
  jumpBufferTimer: number;
  spottedThreat: 'tiger' | 'lion' | null;
  happyTimer: number;
}

export interface HudSnapshot {
  hearts: number;
  maxHearts: number;
  energy: number;
  stamina: number;
  nutrition: number;
  coins: number;
  score: number;
  distance: number;
  positiveCount: number;
  clearedNegativeCount: number;
  wildLeaps: number;
  foodsCollected: number;
  stage: number;
  combo: number;
  lastTip: string | null;
  sweepReady: boolean;
}

export interface SaveData {
  highScore: number;
  totalCoins: number;
  unlockedOutfits: OutfitId[];
  selectedOutfit: OutfitId;
  bestLeaps: number;
  totalClearedNegatives: number;
  soundEnabled: boolean;
  helperAutoJump: boolean;
  language: Language;
}

export interface OutfitOption {
  id: OutfitId;
  nameBn: string;
  nameEn: string;
  dressColor: string;
  trimColor: string;
  ribbonColor: string;
  cost: number;
}

export const OUTFIT_OPTIONS: OutfitOption[] = [
  {
    id: 'coral',
    nameBn: 'লাল-কমলা ফ্রক',
    nameEn: 'Coral Frock',
    dressColor: '#EA580C',
    trimColor: '#FDE047',
    ribbonColor: '#E11D48',
    cost: 0,
  },
  {
    id: 'sky',
    nameBn: 'আকাশী নীল জামা',
    nameEn: 'Sky Blue Dress',
    dressColor: '#0284C7',
    trimColor: '#BAE6FD',
    ribbonColor: '#F59E0B',
    cost: 15,
  },
  {
    id: 'sunflower',
    nameBn: 'সূর্যমুখী হলুদ',
    nameEn: 'Sunflower Yellow',
    dressColor: '#D97706',
    trimColor: '#FEF08A',
    ribbonColor: '#DC2626',
    cost: 30,
  },
  {
    id: 'emerald',
    nameBn: 'সবুজ প্রকৃতি জামা',
    nameEn: 'Meadow Green',
    dressColor: '#059669',
    trimColor: '#A7F3D0',
    ribbonColor: '#F43F5E',
    cost: 50,
  },
];
