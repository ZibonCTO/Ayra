import React from 'react';
import { Apple, BatteryCharging, Coins, Heart, Pause, Play, Volume2, VolumeX, Zap } from 'lucide-react';
import { TRANSLATIONS } from '../game/translations';
import { HudSnapshot, Language } from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  lang: Language;
  isPaused: boolean;
  soundEnabled: boolean;
  onTogglePause: () => void;
  onToggleSound: () => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  lang,
  isPaused,
  soundEnabled,
  onTogglePause,
  onToggleSound,
}) => {
  const t = TRANSLATIONS[lang];

  return (
    <div className="w-full bg-white border border-[#D7E6DA] rounded-2xl px-4 py-3 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Hearts + Stage */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5" aria-label={`${t.heartsLabel}: ${hud.hearts}/${hud.maxHearts}`}>
            {Array.from({ length: hud.maxHearts }).map((_, idx) => {
              const active = idx < hud.hearts;
              return (
                <Heart
                  key={idx}
                  className={`w-6 h-6 transition-transform duration-150 ${
                    active ? 'text-rose-600 fill-rose-600 scale-100' : 'text-slate-300 fill-slate-100 scale-90'
                  }`}
                />
              );
            })}
            <span className="ml-1 text-sm font-bold font-mono-tabular text-[#1A2E22]">
              {hud.hearts}/{hud.maxHearts}
            </span>
          </div>

          <span className="text-slate-300" aria-hidden="true">|</span>

          <div className="text-sm text-[#40594A] whitespace-nowrap">
            <span>{t.stageLabel} </span>
            <strong className="font-mono-tabular text-[#1A2E22]">{hud.stage}</strong>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span className="font-mono-tabular text-[#1A2E22] font-semibold">{hud.distance}m</span>
          </div>
        </div>

        {/* Energy, Stamina, Nutrition Bars */}
        <div className="flex flex-wrap items-center gap-4 flex-1 justify-center max-w-2xl">
          <MeterBar
            icon={<Zap className="w-4 h-4 text-amber-600 shrink-0" />}
            label={t.energyLabel}
            value={hud.energy}
            barColor={hud.energy < 30 ? 'bg-rose-500' : 'bg-amber-500'}
          />
          <MeterBar
            icon={<BatteryCharging className="w-4 h-4 text-sky-600 shrink-0" />}
            label={t.staminaLabel}
            value={hud.stamina}
            barColor="bg-sky-500"
          />
          <MeterBar
            icon={<Apple className="w-4 h-4 text-emerald-600 shrink-0" />}
            label={t.nutritionLabel}
            value={hud.nutrition}
            barColor="bg-emerald-600"
          />
        </div>

        {/* Coins, Score & Utility Controls */}
        <div className="flex items-center gap-4 shrink-0">
          <div className="flex items-center gap-3 text-sm">
            <span className="flex items-center gap-1 font-bold text-amber-700 font-mono-tabular whitespace-nowrap">
              <Coins className="w-4 h-4 text-amber-500" />
              {hud.coins}
            </span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="text-[#40594A] whitespace-nowrap">
              {t.scoreLabel}: <strong className="font-mono-tabular text-[#1A2E22]">{hud.score}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? t.soundOn : t.soundOff}
              title={soundEnabled ? t.soundOn : t.soundOff}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border border-[#D7E6DA] text-[#1A2E22] hover:bg-[#F4F8F2] transition-colors"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>
            <button
              type="button"
              onClick={onTogglePause}
              aria-label={isPaused ? t.resumeGame : t.pauseGame}
              className="min-h-[40px] px-3.5 py-2 flex items-center gap-1.5 rounded-xl border border-[#D7E6DA] text-sm font-semibold text-[#1A2E22] hover:bg-[#F4F8F2] transition-colors whitespace-nowrap"
            >
              {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              <span className="hidden sm:inline">{isPaused ? t.resumeGame : t.pauseGame}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const MeterBar: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: number;
  barColor: string;
}> = ({ icon, label, value, barColor }) => (
  <div className="flex items-center gap-2 min-w-[138px]">
    {icon}
    <div className="flex-1">
      <div className="flex items-center justify-between text-xs font-semibold text-[#2E4638] mb-0.5">
        <span>{label}</span>
        <span className="font-mono-tabular">{value}%</span>
      </div>
      <div className="w-24 sm:w-28 h-2.5 bg-[#E9F1EB] rounded-full overflow-hidden">
        <div
          className={`h-full ${barColor} rounded-full transition-[width] duration-150`}
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
      </div>
    </div>
  </div>
);
