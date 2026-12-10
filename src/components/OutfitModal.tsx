import React from 'react';
import { Check, Coins, Shirt, X } from 'lucide-react';
import { TRANSLATIONS } from '../game/translations';
import { Language, OUTFIT_OPTIONS, OutfitId } from '../game/types';

interface OutfitModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  totalCoins: number;
  unlockedOutfits: OutfitId[];
  selectedOutfit: OutfitId;
  onSelectOrBuy: (id: OutfitId) => void;
}

export const OutfitModal: React.FC<OutfitModalProps> = ({
  isOpen,
  onClose,
  lang,
  totalCoins,
  unlockedOutfits,
  selectedOutfit,
  onSelectOrBuy,
}) => {
  if (!isOpen) return null;
  const t = TRANSLATIONS[lang];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.outfits}
    >
      <div className="w-full max-w-xl rounded-2xl bg-white border border-[#D7E6DA] p-6 sm:p-8 shadow-xl">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E6EFE8]">
          <div>
            <h2 className="text-2xl font-bold text-[#1A2E22] flex items-center gap-2">
              <Shirt className="w-6 h-6 text-orange-600" />
              <span>{t.outfits}</span>
            </h2>
            <p className="text-sm text-[#40594A] mt-1 flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-amber-600" />
              <span>{t.totalCoinsLabel}:</span>
              <strong className="font-mono-tabular text-[#1A2E22]">{totalCoins}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[#D7E6DA] text-[#1A2E22] hover:bg-[#F4F8F2] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {OUTFIT_OPTIONS.map((opt) => {
            const isUnlocked = unlockedOutfits.includes(opt.id);
            const isSelected = selectedOutfit === opt.id;
            const canAfford = totalCoins >= opt.cost;

            return (
              <div
                key={opt.id}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-4 transition-colors ${
                  isSelected
                    ? 'border-orange-500 bg-orange-50/50'
                    : 'border-[#D7E6DA] bg-[#F9FCF8]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-xl border border-black/10 flex items-center justify-center shrink-0"
                    style={{ backgroundColor: opt.dressColor }}
                  >
                    <div
                      className="w-5 h-5 rounded-full border-2 border-white"
                      style={{ backgroundColor: opt.ribbonColor }}
                    />
                  </div>
                  <div>
                    <div className="font-bold text-[#1A2E22]">
                      {lang === 'bn' ? opt.nameBn : opt.nameEn}
                    </div>
                    <div className="text-xs text-[#40594A] mt-0.5">
                      {isSelected
                        ? t.selected
                        : isUnlocked
                          ? t.unlocked
                          : `${opt.cost} ${t.coinsLabel}`}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!isUnlocked && !canAfford}
                  onClick={() => onSelectOrBuy(opt.id)}
                  className={`w-full py-2 px-4 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                    isSelected
                      ? 'bg-emerald-700 text-white cursor-default'
                      : isUnlocked
                        ? 'bg-[#1A2E22] text-white hover:bg-[#2A4736]'
                        : canAfford
                          ? 'bg-amber-500 text-[#1A2E22] hover:bg-amber-400'
                          : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {isSelected ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{t.selected}</span>
                    </>
                  ) : isUnlocked ? (
                    <span>{t.selectOutfit}</span>
                  ) : canAfford ? (
                    <span>
                      {opt.cost} {t.coinsLabel}
                    </span>
                  ) : (
                    <span>{t.notEnoughCoins}</span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
