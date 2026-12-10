import React, { useState } from 'react';
import { BookOpen, Heart, ShieldAlert, Sparkles, X } from 'lucide-react';
import { TRANSLATIONS } from '../game/translations';
import { EntityKind, Language } from '../game/types';

interface FieldGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

const BASKET_IMG = '/src/assets/images/healthy_basket_badge_1796920845434.jpg';

export const FieldGuideModal: React.FC<FieldGuideModalProps> = ({ isOpen, onClose, lang }) => {
  const [imgError, setImgError] = useState(false);
  if (!isOpen) return null;

  const t = TRANSLATIONS[lang];

  const renderGroup = (title: string, icon: React.ReactNode, kinds: EntityKind[], accentBg: string) => (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-base font-bold text-[#1A2E22]">
        {icon}
        <h3>{title}</h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {kinds.map((k) => {
          const item = t.entityTips[k];
          return (
            <div
              key={k}
              className={`rounded-xl border border-[#D7E6DA] p-3.5 ${accentBg}`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-bold text-[#1A2E22]">{item.title}</span>
                <span className="text-xs font-semibold text-emerald-800 whitespace-nowrap">
                  {item.effect}
                </span>
              </div>
              <p className="mt-1 text-sm text-[#40594A] leading-relaxed">{item.tip}</p>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.fieldGuide}
    >
      <div className="relative w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl bg-white border border-[#D7E6DA] p-6 sm:p-8 shadow-xl">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E6EFE8]">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 shrink-0 rounded-xl overflow-hidden border border-[#D7E6DA] bg-amber-50 flex items-center justify-center">
              {!imgError ? (
                <img
                  src={BASKET_IMG}
                  alt={t.fieldGuide}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <BookOpen className="w-7 h-7 text-amber-700" />
              )}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-[#1A2E22]">{t.fieldGuide}</h2>
              <p className="text-sm text-[#40594A] mt-1">{t.guideIntro}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[#D7E6DA] text-[#1A2E22] hover:bg-[#F4F8F2] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-6 space-y-6">
          {renderGroup(
            t.guideSectionWild,
            <Sparkles className="w-5 h-5 text-orange-600" />,
            ['tiger', 'lion'],
            'bg-orange-50/70'
          )}
          {renderGroup(
            t.guideSectionFood,
            <Heart className="w-5 h-5 text-rose-600" />,
            ['food_apple', 'food_carrot', 'food_milk', 'food_banana', 'food_egg', 'heart', 'coin'],
            'bg-amber-50/60'
          )}
          {renderGroup(
            t.guideSectionPositive,
            <BookOpen className="w-5 h-5 text-emerald-600" />,
            ['positive_book', 'positive_water', 'positive_smile', 'positive_clean'],
            'bg-emerald-50/60'
          )}
          {renderGroup(
            t.guideSectionNegative,
            <ShieldAlert className="w-5 h-5 text-purple-700" />,
            ['neg_junk', 'neg_trash', 'neg_smoke'],
            'bg-purple-50/60'
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-[#E6EFE8] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-[#1A2E22] text-white font-semibold hover:bg-[#2A4736] transition-colors whitespace-nowrap"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
