import { SaveData } from './types';

const STORAGE_KEY = 'meghla_sunny_path_save_v1';

export const DEFAULT_SAVE: SaveData = {
  highScore: 0,
  totalCoins: 0,
  unlockedOutfits: ['coral'],
  selectedOutfit: 'coral',
  bestLeaps: 0,
  totalClearedNegatives: 0,
  soundEnabled: true,
  helperAutoJump: false,
  language: 'bn',
};

export function loadSaveData(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      unlockedOutfits: Array.isArray(parsed.unlockedOutfits) && parsed.unlockedOutfits.length > 0
        ? parsed.unlockedOutfits
        : ['coral'],
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function persistSaveData(data: SaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota issues gracefully
  }
}
