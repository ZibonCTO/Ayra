import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Award,
  BookOpen,
  Coins,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { FieldGuideModal } from './components/FieldGuideModal';
import { GameHud } from './components/GameHud';
import { OutfitModal } from './components/OutfitModal';
import {
  createInitialEngineState,
  EngineState,
  getHudSnapshot,
  triggerJump,
  triggerSweep,
  updateGameWorld,
} from './game/engine';
import {
  drawEntity,
  drawGirl,
  drawParticlesAndTexts,
  drawWorldBackground,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './game/renderer';
import { soundFX } from './game/sound';
import { loadSaveData, persistSaveData } from './game/storage';
import { TRANSLATIONS } from './game/translations';
import {
  GameState,
  HudSnapshot,
  OUTFIT_OPTIONS,
  OutfitId,
  SaveData,
} from './game/types';

const HERO_IMG = '/src/assets/images/girl_runner_hero_1796920844177.jpg';

export default function App() {
  const [saveData, setSaveData] = useState<SaveData>(() => {
    const loaded = loadSaveData();
    soundFX.enabled = loaded.soundEnabled;
    return loaded;
  });

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [showGuide, setShowGuide] = useState(false);
  const [showOutfits, setShowOutfits] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const engineRef = useRef<EngineState>(createInitialEngineState());
  const [hud, setHud] = useState<HudSnapshot>(() => getHudSnapshot(engineRef.current));
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);

  const lang = saveData.language;
  const t = TRANSLATIONS[lang];
  const currentOutfit =
    OUTFIT_OPTIONS.find((o) => o.id === saveData.selectedOutfit) ?? OUTFIT_OPTIONS[0];

  const updateSave = useCallback((updater: (prev: SaveData) => SaveData) => {
    setSaveData((prev) => {
      const next = updater(prev);
      persistSaveData(next);
      return next;
    });
  }, []);

  const handleToggleSound = useCallback(() => {
    updateSave((prev) => {
      const nextEnabled = !prev.soundEnabled;
      soundFX.enabled = nextEnabled;
      return { ...prev, soundEnabled: nextEnabled };
    });
  }, [updateSave]);

  const handleToggleLanguage = useCallback(() => {
    updateSave((prev) => ({
      ...prev,
      language: prev.language === 'bn' ? 'en' : 'bn',
    }));
  }, [updateSave]);

  const handleToggleHelperJump = useCallback(() => {
    updateSave((prev) => ({
      ...prev,
      helperAutoJump: !prev.helperAutoJump,
    }));
  }, [updateSave]);

  const handleSelectOrBuyOutfit = useCallback(
    (id: OutfitId) => {
      const target = OUTFIT_OPTIONS.find((o) => o.id === id);
      if (!target) return;
      updateSave((prev) => {
        if (prev.unlockedOutfits.includes(id)) {
          return { ...prev, selectedOutfit: id };
        }
        if (prev.totalCoins >= target.cost) {
          soundFX.coin();
          return {
            ...prev,
            totalCoins: prev.totalCoins - target.cost,
            unlockedOutfits: [...prev.unlockedOutfits, id],
            selectedOutfit: id,
          };
        }
        return prev;
      });
    },
    [updateSave]
  );

  const finishRunAndPersist = useCallback(
    (finalHud: HudSnapshot) => {
      updateSave((prev) => {
        const beatHigh = finalHud.score > prev.highScore;
        setIsNewRecord(beatHigh && finalHud.score > 0);
        return {
          ...prev,
          highScore: Math.max(prev.highScore, finalHud.score),
          totalCoins: prev.totalCoins + finalHud.coins,
          bestLeaps: Math.max(prev.bestLeaps, finalHud.wildLeaps),
          totalClearedNegatives: prev.totalClearedNegatives + finalHud.clearedNegativeCount,
        };
      });
    },
    [updateSave]
  );

  const startNewGame = useCallback(() => {
    const fresh = createInitialEngineState();
    engineRef.current = fresh;
    setHud(getHudSnapshot(fresh));
    setIsNewRecord(false);
    setShowGuide(false);
    setShowOutfits(false);
    setGameState('PLAYING');
    lastFrameRef.current = performance.now();
  }, []);

  const handleJumpAction = useCallback(() => {
    if (gameState !== 'PLAYING') return;
    triggerJump(engineRef.current);
  }, [gameState]);

  const handleSweepAction = useCallback(() => {
    if (gameState !== 'PLAYING') return;
    triggerSweep(engineRef.current, lang);
  }, [gameState, lang]);

  const handleTogglePause = useCallback(() => {
    setGameState((prev) => {
      if (prev === 'PLAYING') return 'PAUSED';
      if (prev === 'PAUSED') {
        lastFrameRef.current = performance.now();
        return 'PLAYING';
      }
      return prev;
    });
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (gameState === 'PLAYING') {
        if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          triggerJump(engineRef.current);
        } else if (
          e.code === 'KeyE' ||
          e.code === 'ArrowRight' ||
          e.code === 'ShiftLeft' ||
          e.code === 'ShiftRight' ||
          e.code === 'KeyF'
        ) {
          e.preventDefault();
          triggerSweep(engineRef.current, lang);
        } else if (e.code === 'KeyP' || e.code === 'Escape') {
          e.preventDefault();
          setGameState('PAUSED');
        }
      } else if (gameState === 'PAUSED') {
        if (e.code === 'KeyP' || e.code === 'Escape' || e.code === 'Space') {
          e.preventDefault();
          lastFrameRef.current = performance.now();
          setGameState('PLAYING');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, lang]);

  // Main 60fps Canvas Loop
  useEffect(() => {
    if (gameState !== 'PLAYING' && gameState !== 'PAUSED') {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    let hudTickCounter = 0;

    const renderCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const state = engineRef.current;
      ctx.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

      drawWorldBackground(ctx, state.scrollX, state.stage, state.time);

      for (const ent of state.entities) {
        drawEntity(ctx, ent, lang, state.time);
      }

      drawGirl(ctx, state.player, currentOutfit, lang, state.time);
      drawParticlesAndTexts(ctx, state.particles, state.floatingTexts);

      // Subtle stage banner on canvas when advancing stage
      if (state.stageBannerTimer > 0) {
        const stageName = t.stageNames[(state.stage - 1) % t.stageNames.length];
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.strokeStyle = '#EA580C';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(WORLD_WIDTH / 2 - 190, 26, 380, 52, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#1A2E22';
        ctx.font = '700 20px "Hind Siliguri", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${t.stageLabel} ${state.stage}: ${stageName}`, WORLD_WIDTH / 2, 52);
        ctx.restore();
      }
    };

    const tick = (now: number) => {
      const dt = (now - lastFrameRef.current) / 1000;
      lastFrameRef.current = now;

      if (gameState === 'PLAYING') {
        const result = updateGameWorld(
          engineRef.current,
          dt,
          lang,
          saveData.helperAutoJump
        );

        hudTickCounter += 1;
        if (hudTickCounter % 3 === 0 || result.gameOver) {
          const snapshot = getHudSnapshot(engineRef.current);
          setHud(snapshot);
          if (result.gameOver) {
            finishRunAndPersist(snapshot);
            setGameState('GAME_OVER');
            renderCanvas();
            return;
          }
        }
      }

      renderCanvas();
      rafRef.current = requestAnimationFrame(tick);
    };

    lastFrameRef.current = performance.now();
    renderCanvas();
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [gameState, lang, currentOutfit, saveData.helperAutoJump, finishRunAndPersist, t]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8F2] text-[#1A2E22]">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="w-full bg-white/95 border-b border-[#D7E6DA]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => setGameState('TITLE_MENU')}
            className="text-xl font-bold tracking-tight text-[#1A2E22] hover:text-orange-700 transition-colors whitespace-nowrap shrink-0 text-left"
          >
            {t.gameTitle}
          </button>

          {/* Zone 2: Clean single-line text nav links */}
          <nav className="flex items-center gap-5 sm:gap-7 text-sm font-semibold text-[#40594A]">
            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="hover:text-[#1A2E22] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.fieldGuide}
            </button>
            <button
              type="button"
              onClick={() => setShowOutfits(true)}
              className="hover:text-[#1A2E22] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.outfits}
            </button>
            <button
              type="button"
              onClick={handleToggleLanguage}
              className="hover:text-[#1A2E22] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'bn' ? 'English' : 'বাংলা'}
            </button>
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={saveData.soundEnabled ? t.soundOn : t.soundOff}
              className="hidden sm:inline-flex items-center gap-1.5 hover:text-[#1A2E22] transition-colors whitespace-nowrap shrink-0"
            >
              {saveData.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-700" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
              <span>{saveData.soundEnabled ? t.soundOn : t.soundOff}</span>
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            {gameState === 'PLAYING' || gameState === 'PAUSED' ? (
              <button
                type="button"
                onClick={startNewGame}
                className="px-4 py-2 rounded-xl bg-[#EA580C] text-white text-sm font-semibold hover:bg-[#C2410C] transition-colors whitespace-nowrap shrink-0"
              >
                {t.playAgain}
              </button>
            ) : (
              <button
                type="button"
                onClick={startNewGame}
                className="px-4 py-2 rounded-xl bg-[#EA580C] text-white text-sm font-semibold hover:bg-[#C2410C] transition-colors whitespace-nowrap shrink-0"
              >
                {t.startGame}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-6 flex flex-col justify-center">
        {gameState === 'TITLE_MENU' && (
          <section className="space-y-6">
            {/* 2-Column Hero Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left Narrative & Start Card */}
              <div className="lg:col-span-6 bg-white border border-[#D7E6DA] rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="text-xs font-semibold text-emerald-800 tracking-wide">
                    {t.stageNames[0]} · {t.stageNames[1]}
                  </div>
                  <h1
                    className="text-3xl sm:text-4xl font-bold text-[#1A2E22] leading-tight"
                    style={{ textWrap: 'balance' }}
                  >
                    {t.gameTitle}
                  </h1>
                  <p className="text-base text-[#40594A] leading-relaxed max-w-xl">
                    {t.gameSubtitle}
                  </p>

                  {/* Concise 4-point gameplay overview without pill clutter */}
                  <ul className="pt-2 space-y-2.5 text-sm text-[#2E4638]">
                    <li className="flex items-start gap-2.5">
                      <span className="font-bold text-orange-600 mt-0.5">01.</span>
                      <span>{t.entityTips.tiger.tip}</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="font-bold text-emerald-700 mt-0.5">02.</span>
                      <span>{t.entityTips.food_apple.tip} ({t.energyLabel}, {t.staminaLabel}, {t.nutritionLabel})</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="font-bold text-rose-600 mt-0.5">03.</span>
                      <span>{t.entityTips.heart.tip}</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="font-bold text-purple-700 mt-0.5">04.</span>
                      <span>{t.entityTips.neg_trash.tip}</span>
                    </li>
                  </ul>
                </div>

                {/* Controls & Kids Auto-Jump Helper Toggle */}
                <div className="space-y-4 pt-4 border-t border-[#E6EFE8]">
                  <label className="flex items-start gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={saveData.helperAutoJump}
                      onChange={handleToggleHelperJump}
                      className="mt-1 w-5 h-5 accent-[#EA580C] rounded cursor-pointer"
                    />
                    <div>
                      <div className="text-sm font-bold text-[#1A2E22]">
                        {t.helperJumpLabel}
                      </div>
                      <div className="text-xs text-[#40594A]">
                        {t.helperJumpDesc}
                      </div>
                    </div>
                  </label>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={startNewGame}
                      className="min-h-[48px] px-7 py-3 rounded-xl bg-[#EA580C] text-white text-base font-bold hover:bg-[#C2410C] transition-colors flex items-center gap-2 whitespace-nowrap"
                    >
                      <Play className="w-5 h-5 fill-white" />
                      <span>{t.startGame}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowGuide(true)}
                      className="min-h-[48px] px-5 py-3 rounded-xl bg-[#F4F8F2] border border-[#D7E6DA] text-[#1A2E22] text-sm font-semibold hover:bg-[#E8F1E5] transition-colors flex items-center gap-2 whitespace-nowrap"
                    >
                      <BookOpen className="w-4 h-4 text-emerald-700" />
                      <span>{t.fieldGuide}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Storybook Illustration */}
              <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#D7E6DA] bg-amber-50 min-h-[280px] flex items-center justify-center">
                {!heroImgFailed ? (
                  <img
                    src={HERO_IMG}
                    alt={t.gameTitle}
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full lg:h-full object-cover"
                  />
                ) : (
                  <div className="p-8 text-center space-y-2">
                    <Sparkles className="w-10 h-10 text-orange-600 mx-auto" />
                    <div className="font-bold text-lg text-[#1A2E22]">{t.gameTitle}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Full-Width 4-Column Progress Summary Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatTile
                icon={<Award className="w-5 h-5 text-orange-600" />}
                label={t.highScoreLabel}
                value={String(saveData.highScore)}
              />
              <StatTile
                icon={<Coins className="w-5 h-5 text-amber-600" />}
                label={t.totalCoinsLabel}
                value={String(saveData.totalCoins)}
              />
              <StatTile
                icon={<Sparkles className="w-5 h-5 text-emerald-700" />}
                label={t.leapsLabel}
                value={String(saveData.bestLeaps)}
              />
              <StatTile
                icon={<Wind className="w-5 h-5 text-purple-700" />}
                label={t.clearedLabel}
                value={String(saveData.totalClearedNegatives)}
              />
            </div>
          </section>
        )}

        {(gameState === 'PLAYING' || gameState === 'PAUSED' || gameState === 'GAME_OVER') && (
          <section className="space-y-4">
            {/* Unobtrusive Top HUD */}
            <GameHud
              hud={hud}
              lang={lang}
              isPaused={gameState === 'PAUSED'}
              soundEnabled={saveData.soundEnabled}
              onTogglePause={handleTogglePause}
              onToggleSound={handleToggleSound}
            />

            {/* Game Canvas Stage */}
            <div className="relative w-full rounded-2xl overflow-hidden border border-[#D7E6DA] bg-[#CFEFFF] shadow-sm">
              <canvas
                ref={canvasRef}
                width={WORLD_WIDTH}
                height={WORLD_HEIGHT}
                onClick={handleJumpAction}
                className="w-full h-auto block cursor-pointer select-none touch-manipulation"
              />

              {/* Pause Overlay */}
              {gameState === 'PAUSED' && (
                <div className="absolute inset-0 bg-black/45 flex items-center justify-center p-4">
                  <div className="w-full max-w-sm rounded-2xl bg-white border border-[#D7E6DA] p-6 text-center space-y-5 shadow-xl">
                    <h2 className="text-2xl font-bold text-[#1A2E22]">{t.pausedTitle}</h2>
                    <div className="flex flex-col gap-3">
                      <button
                        type="button"
                        onClick={handleTogglePause}
                        className="w-full py-3 px-6 rounded-xl bg-[#EA580C] text-white font-bold hover:bg-[#C2410C] transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                      >
                        <Play className="w-5 h-5 fill-white" />
                        <span>{t.resumeGame}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setGameState('TITLE_MENU')}
                        className="w-full py-2.5 px-6 rounded-xl border border-[#D7E6DA] text-[#1A2E22] font-semibold hover:bg-[#F4F8F2] transition-colors whitespace-nowrap"
                      >
                        {t.backToMenu}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Game Over Summary Modal */}
              {gameState === 'GAME_OVER' && (
                <div className="absolute inset-0 bg-black/55 flex items-center justify-center p-4">
                  <div className="w-full max-w-lg rounded-2xl bg-white border border-[#D7E6DA] p-6 sm:p-8 space-y-5 shadow-xl">
                    <div className="text-center space-y-1">
                      {isNewRecord && (
                        <div className="text-sm font-bold text-orange-600">{t.newRecord}</div>
                      )}
                      <h2 className="text-2xl sm:text-3xl font-bold text-[#1A2E22]">
                        {t.gameOverTitle}
                      </h2>
                      <p className="text-sm text-[#40594A]">{t.gameOverSubtitle}</p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
                      <SummaryMetric label={t.scoreLabel} value={String(hud.score)} />
                      <SummaryMetric label={t.coinsLabel} value={`+${hud.coins}`} />
                      <SummaryMetric label={t.leapsLabel} value={String(hud.wildLeaps)} />
                      <SummaryMetric label={t.foodsLabel} value={String(hud.foodsCollected)} />
                      <SummaryMetric label={t.positiveLabel} value={String(hud.positiveCount)} />
                      <SummaryMetric label={t.clearedLabel} value={String(hud.clearedNegativeCount)} />
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={startNewGame}
                        className="min-h-[48px] px-7 py-3 rounded-xl bg-[#EA580C] text-white font-bold hover:bg-[#C2410C] transition-colors flex items-center gap-2 whitespace-nowrap"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>{t.playAgain}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setGameState('TITLE_MENU')}
                        className="min-h-[48px] px-5 py-3 rounded-xl border border-[#D7E6DA] text-[#1A2E22] font-semibold hover:bg-[#F4F8F2] transition-colors whitespace-nowrap"
                      >
                        {t.backToMenu}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Controls & Educational Tip Bar */}
            <div className="bg-white border border-[#D7E6DA] rounded-2xl px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-sm text-[#2E4638] font-medium text-center sm:text-left">
                {hud.lastTip ? (
                  <span>{hud.lastTip}</span>
                ) : (
                  <span>
                    {t.jumpHint} · {t.sweepHint}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-center">
                <button
                  type="button"
                  onClick={handleSweepAction}
                  disabled={!hud.sweepReady || gameState !== 'PLAYING'}
                  className="flex-1 sm:flex-initial min-h-[48px] px-6 py-2.5 rounded-xl bg-emerald-700 text-white font-bold hover:bg-emerald-800 disabled:opacity-50 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Wind className="w-5 h-5" />
                  <span>{t.sweepBtn}</span>
                  <span className="text-xs opacity-85 hidden md:inline">({t.sweepHint})</span>
                </button>
                <button
                  type="button"
                  onClick={handleJumpAction}
                  disabled={gameState !== 'PLAYING'}
                  className="flex-1 sm:flex-initial min-h-[48px] px-7 py-2.5 rounded-xl bg-[#EA580C] text-white font-bold hover:bg-[#C2410C] disabled:opacity-50 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <ArrowUp className="w-5 h-5" />
                  <span>{t.jumpBtn}</span>
                  <span className="text-xs opacity-85 hidden md:inline">({t.jumpHint})</span>
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      <FieldGuideModal
        isOpen={showGuide}
        onClose={() => setShowGuide(false)}
        lang={lang}
      />

      <OutfitModal
        isOpen={showOutfits}
        onClose={() => setShowOutfits(false)}
        lang={lang}
        totalCoins={saveData.totalCoins}
        unlockedOutfits={saveData.unlockedOutfits}
        selectedOutfit={saveData.selectedOutfit}
        onSelectOrBuy={handleSelectOrBuyOutfit}
      />
    </div>
  );
}

const StatTile: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({
  icon,
  label,
  value,
}) => (
  <div className="bg-white border border-[#D7E6DA] rounded-2xl px-4 py-4 flex items-center gap-3.5">
    <div className="w-10 h-10 rounded-xl bg-[#F4F8F2] flex items-center justify-center shrink-0">
      {icon}
    </div>
    <div>
      <div className="text-xs font-semibold text-[#40594A]">{label}</div>
      <div className="text-xl font-bold font-mono-tabular text-[#1A2E22]">{value}</div>
    </div>
  </div>
);

const SummaryMetric: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="rounded-xl border border-[#E6EFE8] bg-[#F9FCF8] px-3 py-3">
    <div className="text-xs text-[#40594A]">{label}</div>
    <div className="text-lg font-bold font-mono-tabular text-[#1A2E22] mt-0.5">{value}</div>
  </div>
);
