import { GROUND_Y, WORLD_WIDTH } from './renderer';
import { soundFX } from './sound';
import { TRANSLATIONS } from './translations';
import {
  EntityKind,
  FloatingText,
  HudSnapshot,
  Language,
  Particle,
  PlayerActor,
  WorldEntity,
} from './types';

export interface EngineState {
  player: PlayerActor;
  entities: WorldEntity[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  scrollX: number;
  baseSpeed: number;
  nextSpawnX: number;
  nextEntityId: number;
  nextTextId: number;
  time: number;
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
  lowEnergyWarnTimer: number;
  stageBannerTimer: number;
}

const FOOD_KINDS: EntityKind[] = [
  'food_apple',
  'food_carrot',
  'food_milk',
  'food_banana',
  'food_egg',
];

const POSITIVE_KINDS: EntityKind[] = [
  'positive_book',
  'positive_water',
  'positive_smile',
  'positive_clean',
];

const NEGATIVE_KINDS: EntityKind[] = ['neg_junk', 'neg_trash', 'neg_smoke'];

export function createInitialEngineState(): EngineState {
  return {
    player: {
      x: 210,
      y: GROUND_Y - 38,
      vy: 0,
      width: 44,
      height: 76,
      isGrounded: true,
      jumpsRemaining: 2,
      scaleX: 1,
      scaleY: 1,
      runCycle: 0,
      invincibleTimer: 0,
      sweepTimer: 0,
      sweepCooldown: 0,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      spottedThreat: null,
      happyTimer: 0,
    },
    entities: [],
    particles: [],
    floatingTexts: [],
    scrollX: 0,
    baseSpeed: 330,
    nextSpawnX: WORLD_WIDTH + 140,
    nextEntityId: 1,
    nextTextId: 1,
    time: 0,
    hearts: 3,
    maxHearts: 5,
    energy: 85,
    stamina: 85,
    nutrition: 30,
    coins: 0,
    score: 0,
    distance: 0,
    positiveCount: 0,
    clearedNegativeCount: 0,
    wildLeaps: 0,
    foodsCollected: 0,
    stage: 1,
    combo: 0,
    lastTip: null,
    lowEnergyWarnTimer: 0,
    stageBannerTimer: 0,
  };
}

export function triggerJump(state: EngineState) {
  state.player.jumpBufferTimer = 0.14;
}

export function triggerSweep(state: EngineState, lang: Language) {
  const p = state.player;
  if (p.sweepCooldown > 0) return;
  p.sweepTimer = 0.34;
  p.sweepCooldown = 0.48;
  state.stamina = Math.max(0, state.stamina - 4);
  soundFX.sweep();

  // Burst of clean emerald/sky particles in front of her
  for (let i = 0; i < 12; i++) {
    state.particles.push({
      x: p.x + 30 + Math.random() * 60,
      y: p.y + (Math.random() - 0.5) * 44,
      vx: 140 + Math.random() * 180,
      vy: (Math.random() - 0.5) * 140,
      radius: 4 + Math.random() * 4,
      color: i % 2 === 0 ? '#10B981' : '#38BDF8',
      alpha: 1,
      life: 0.35,
      maxLife: 0.35,
      shape: 'star',
    });
  }

  // Immediately clear any negative item in sweep reach
  clearNegativesInSweepZone(state, lang);
}

function clearNegativesInSweepZone(state: EngineState, lang: Language) {
  const p = state.player;
  const t = TRANSLATIONS[lang];
  for (const e of state.entities) {
    if (e.cleared || e.collected) continue;
    if (!e.kind.startsWith('neg_')) continue;
    const dx = e.x - p.x;
    const dy = Math.abs(e.y - p.y);
    if (dx >= -25 && dx <= 165 && dy <= 92) {
      e.cleared = true;
      state.clearedNegativeCount += 1;
      state.combo += 1;
      const pts = 35 + Math.min(40, state.combo * 5);
      state.score += pts;
      state.nutrition = Math.min(100, state.nutrition + 4);
      state.lastTip = t.entityTips[e.kind].tip;
      soundFX.clearNegative();
      spawnBurst(state, e.x, e.y, '#10B981', 14, 'star');
      spawnText(state, e.x, e.y - 24, `${t.clearedNegative} +${pts}`, '#047857');
    }
  }
}

function spawnBurst(
  state: EngineState,
  x: number,
  y: number,
  color: string,
  count: number,
  shape: 'circle' | 'star' = 'circle'
) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const speed = 70 + Math.random() * 140;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      radius: 3 + Math.random() * 3.5,
      color,
      alpha: 1,
      life: 0.48,
      maxLife: 0.48,
      shape,
    });
  }
}

function spawnText(state: EngineState, x: number, y: number, text: string, color: string) {
  state.floatingTexts.push({
    id: state.nextTextId++,
    x,
    y,
    text,
    color,
    life: 1.05,
    maxLife: 1.05,
  });
}

function pushEntity(state: EngineState, kind: EntityKind, x: number, y: number) {
  const isWild = kind === 'tiger' || kind === 'lion';
  state.entities.push({
    id: state.nextEntityId++,
    kind,
    x,
    y,
    baseY: y,
    width: isWild ? 72 : 42,
    height: isWild ? 48 : 42,
    vx: isWild ? -42 : 0, // Tigers & lions walk slightly toward her for lively motion!
    bobPhase: Math.random() * Math.PI * 2,
    passed: false,
    collected: false,
    cleared: false,
  });
}

function spawnPattern(state: EngineState) {
  const roll = Math.random();
  const baseX = WORLD_WIDTH + 90;

  if (roll < 0.28) {
    // Tiger + Coin arc overhead to teach jumping over tiger!
    pushEntity(state, 'tiger', baseX, GROUND_Y - 26);
    pushEntity(state, 'coin', baseX - 45, GROUND_Y - 125);
    pushEntity(state, 'coin', baseX, GROUND_Y - 150);
    pushEntity(state, 'coin', baseX + 45, GROUND_Y - 125);
    state.nextSpawnX = 360 + Math.random() * 110;
  } else if (roll < 0.54) {
    // Lion + Healthy food overhead!
    pushEntity(state, 'lion', baseX, GROUND_Y - 26);
    const food = FOOD_KINDS[Math.floor(Math.random() * FOOD_KINDS.length)];
    pushEntity(state, food, baseX, GROUND_Y - 148);
    if (Math.random() < 0.6) {
      pushEntity(state, 'coin', baseX + 75, GROUND_Y - 95);
    }
    state.nextSpawnX = 370 + Math.random() * 120;
  } else if (roll < 0.78) {
    // Negative item on the road + Positive habit higher or just past it!
    const neg = NEGATIVE_KINDS[Math.floor(Math.random() * NEGATIVE_KINDS.length)];
    const pos = POSITIVE_KINDS[Math.floor(Math.random() * POSITIVE_KINDS.length)];
    pushEntity(state, neg, baseX, GROUND_Y - 28);
    pushEntity(state, pos, baseX + 125, GROUND_Y - 110);
    state.nextSpawnX = 320 + Math.random() * 90;
  } else {
    // Food & Positive refreshment stretch (+ occasional Heart!)
    const f1 = FOOD_KINDS[Math.floor(Math.random() * FOOD_KINDS.length)];
    const f2 = FOOD_KINDS[Math.floor(Math.random() * FOOD_KINDS.length)];
    pushEntity(state, f1, baseX, GROUND_Y - 34);
    pushEntity(state, f2, baseX + 100, GROUND_Y - 96);
    if (state.hearts < state.maxHearts && Math.random() < 0.34) {
      pushEntity(state, 'heart', baseX + 200, GROUND_Y - 125);
    } else {
      pushEntity(state, 'coin', baseX + 195, GROUND_Y - 40);
    }
    state.nextSpawnX = 330 + Math.random() * 100;
  }
}

export function updateGameWorld(
  state: EngineState,
  rawDt: number,
  lang: Language,
  helperAutoJump: boolean
): { gameOver: boolean } {
  const dt = Math.min(0.05, Math.max(0.001, rawDt));
  const t = TRANSLATIONS[lang];
  const p = state.player;
  state.time += dt;

  // Stage progression every 450m
  const newStage = Math.floor(state.distance / 450) + 1;
  if (newStage > state.stage) {
    state.stage = newStage;
    state.stageBannerTimer = 2.6;
    soundFX.stageUp();
    spawnText(state, p.x + 120, 140, `${t.stageLabel} ${state.stage}!`, '#EA580C');
  }
  if (state.stageBannerTimer > 0) state.stageBannerTimer = Math.max(0, state.stageBannerTimer - dt);

  // Speed scales gently with stage and energy
  const energyFactor = state.energy < 25 ? 0.78 : 1.0;
  const stageBonus = Math.min(170, (state.stage - 1) * 26);
  const currentSpeed = (state.baseSpeed + stageBonus) * energyFactor;

  state.scrollX += currentSpeed * dt;
  state.distance += (currentSpeed * dt) / 28;
  state.score += currentSpeed * dt * 0.03;

  // Gentle Energy drain & Stamina regeneration
  state.energy = Math.max(0, state.energy - 1.35 * dt);
  if (state.energy > 25) {
    state.stamina = Math.min(100, state.stamina + 4.5 * dt);
  } else {
    state.stamina = Math.max(0, state.stamina - 2.0 * dt);
  }

  if (state.energy <= 0) {
    state.hearts -= 1;
    if (state.hearts <= 0) {
      soundFX.gameOver();
      return { gameOver: true };
    }
    state.energy = 55;
    state.stamina = 60;
    p.invincibleTimer = 1.4;
    soundFX.bump();
    spawnText(state, p.x, p.y - 60, t.lowEnergy, '#DC2626');
  }

  // Timers
  if (p.invincibleTimer > 0) p.invincibleTimer = Math.max(0, p.invincibleTimer - dt);
  if (p.sweepTimer > 0) {
    p.sweepTimer = Math.max(0, p.sweepTimer - dt);
    clearNegativesInSweepZone(state, lang);
  }
  if (p.sweepCooldown > 0) p.sweepCooldown = Math.max(0, p.sweepCooldown - dt);
  if (p.happyTimer > 0) p.happyTimer = Math.max(0, p.happyTimer - dt);
  if (p.coyoteTimer > 0) p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
  if (p.jumpBufferTimer > 0) p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
  if (state.lowEnergyWarnTimer > 0) state.lowEnergyWarnTimer = Math.max(0, state.lowEnergyWarnTimer - dt);

  // Detect approaching Tiger or Lion so she spots them!
  let nearestThreat: 'tiger' | 'lion' | null = null;
  let nearestDist = Infinity;
  for (const e of state.entities) {
    if (e.passed || e.cleared) continue;
    if (e.kind === 'tiger' || e.kind === 'lion') {
      const dist = e.x - p.x;
      if (dist > 10 && dist < 310 && dist < nearestDist) {
        nearestDist = dist;
        nearestThreat = e.kind;
      }
      // Optional Kids Helper Auto-Jump when spotting a tiger or lion at ideal jump distance
      if (helperAutoJump && p.isGrounded && dist > 70 && dist < 145) {
        p.jumpBufferTimer = 0.12;
      }
    }
  }
  p.spottedThreat = nearestThreat;

  // Execute buffered jump (ground/coyote OR double jump)
  if (p.jumpBufferTimer > 0) {
    if (p.isGrounded || p.coyoteTimer > 0) {
      p.vy = -690;
      p.isGrounded = false;
      p.coyoteTimer = 0;
      p.jumpsRemaining = 1;
      p.jumpBufferTimer = 0;
      p.scaleX = 0.84;
      p.scaleY = 1.18;
      state.stamina = Math.max(0, state.stamina - 2.5);
      soundFX.jump();
      spawnBurst(state, p.x, GROUND_Y + 6, '#D6C7A9', 6, 'circle');
    } else if (p.jumpsRemaining > 0) {
      p.vy = -610;
      p.jumpsRemaining = 0;
      p.jumpBufferTimer = 0;
      p.scaleX = 0.86;
      p.scaleY = 1.15;
      state.stamina = Math.max(0, state.stamina - 3);
      soundFX.doubleJump();
      spawnBurst(state, p.x, p.y + 30, '#FDE047', 8, 'star');
    }
  }

  // Gravity & vertical motion
  const gravity = 1780;
  p.vy += gravity * dt;
  p.y += p.vy * dt;

  const groundPlayerY = GROUND_Y - 38;
  if (p.y >= groundPlayerY) {
    if (!p.isGrounded) {
      p.scaleX = 1.16;
      p.scaleY = 0.86;
      spawnBurst(state, p.x, GROUND_Y + 8, '#D6C7A9', 5, 'circle');
    }
    p.y = groundPlayerY;
    p.vy = 0;
    p.isGrounded = true;
    p.coyoteTimer = 0.1;
    p.jumpsRemaining = 2;
  } else {
    p.isGrounded = false;
  }

  // Smooth squash & stretch recovery
  p.scaleX += (1 - p.scaleX) * Math.min(1, dt * 14);
  p.scaleY += (1 - p.scaleY) * Math.min(1, dt * 14);
  p.runCycle += dt * (currentSpeed * 0.036);

  // Spawner
  state.nextSpawnX -= currentSpeed * dt;
  if (state.nextSpawnX <= 0) {
    spawnPattern(state);
  }

  // Entity updates & collisions
  for (const e of state.entities) {
    e.x -= (currentSpeed - e.vx) * dt;

    if (e.collected || e.cleared) continue;

    // Check if cleanly leaped over a Tiger or Lion!
    if ((e.kind === 'tiger' || e.kind === 'lion') && !e.passed && e.x < p.x - 42) {
      e.passed = true;
      state.wildLeaps += 1;
      state.combo += 1;
      const bonus = e.kind === 'lion' ? 50 : 40;
      state.score += bonus;
      soundFX.wildClear();
      spawnText(
        state,
        p.x,
        p.y - 54,
        e.kind === 'lion' ? t.jumpOverLion : t.jumpOverTiger,
        '#EA580C'
      );
    }

    // Hitbox overlap check (forgiving kid-friendly boxes)
    const hitDx = Math.abs(e.x - p.x);
    const hitDy = Math.abs(e.y - p.y);
    const reachX = e.kind === 'tiger' || e.kind === 'lion' ? 38 : 34;
    const reachY = e.kind === 'tiger' || e.kind === 'lion' ? 36 : 38;

    if (hitDx < reachX && hitDy < reachY) {
      if (e.kind === 'tiger' || e.kind === 'lion') {
        if (p.invincibleTimer <= 0) {
          e.passed = true;
          state.hearts -= 1;
          state.combo = 0;
          p.invincibleTimer = 1.5;
          p.vy = -380;
          p.isGrounded = false;
          soundFX.bump();
          spawnBurst(state, p.x, p.y, '#EF4444', 12, 'circle');
          spawnText(state, p.x, p.y - 54, t.bumpAnimal, '#DC2626');
          state.lastTip = t.entityTips[e.kind].tip;
          if (state.hearts <= 0) {
            soundFX.gameOver();
            return { gameOver: true };
          }
        }
      } else if (e.kind.startsWith('neg_')) {
        if (p.sweepTimer > 0) {
          clearNegativesInSweepZone(state, lang);
        } else if (p.invincibleTimer <= 0) {
          e.cleared = true;
          state.energy = Math.max(0, state.energy - 16);
          state.stamina = Math.max(0, state.stamina - 14);
          state.combo = 0;
          p.invincibleTimer = 0.85;
          soundFX.bump();
          spawnBurst(state, e.x, e.y, '#9333EA', 10, 'circle');
          spawnText(state, e.x, e.y - 36, t.bumpNegative, '#7E22CE');
          state.lastTip = t.entityTips[e.kind].tip;
        }
      } else if (e.kind === 'coin') {
        e.collected = true;
        state.coins += 1;
        state.score += 20;
        p.happyTimer = 0.45;
        soundFX.coin();
        spawnBurst(state, e.x, e.y, '#F59E0B', 10, 'star');
        spawnText(state, e.x, e.y - 26, '+1 ৳', '#B45309');
      } else if (e.kind === 'heart') {
        e.collected = true;
        if (state.hearts < state.maxHearts) {
          state.hearts += 1;
        } else {
          state.score += 100;
        }
        state.energy = Math.min(100, state.energy + 15);
        p.happyTimer = 0.7;
        soundFX.heart();
        spawnBurst(state, e.x, e.y, '#E11D48', 14, 'star');
        spawnText(state, e.x, e.y - 30, '+1 ♥', '#E11D48');
        state.lastTip = t.entityTips.heart.tip;
      } else if (e.kind.startsWith('food_')) {
        e.collected = true;
        state.foodsCollected += 1;
        state.energy = Math.min(100, state.energy + 16);
        state.stamina = Math.min(100, state.stamina + 18);
        state.nutrition += 18;
        state.score += 25;
        p.happyTimer = 0.55;
        soundFX.food();
        spawnBurst(state, e.x, e.y, '#F59E0B', 10, 'star');
        state.lastTip = `${t.entityTips[e.kind].title}: ${t.entityTips[e.kind].tip}`;
        spawnText(state, e.x, e.y - 28, t.entityTips[e.kind].effect, '#D97706');

        // Full 100% nutrition rewards +1 Heart!
        if (state.nutrition >= 100) {
          state.nutrition = 25;
          if (state.hearts < state.maxHearts) {
            state.hearts += 1;
          } else {
            state.score += 120;
          }
          soundFX.heart();
          spawnBurst(state, p.x, p.y - 20, '#E11D48', 16, 'star');
          spawnText(state, p.x, p.y - 68, t.nutritionFullHeart, '#E11D48');
        }
      } else if (e.kind.startsWith('positive_')) {
        e.collected = true;
        state.positiveCount += 1;
        state.combo += 1;
        state.energy = Math.min(100, state.energy + 8);
        state.stamina = Math.min(100, state.stamina + 12);
        state.nutrition = Math.min(100, state.nutrition + 10);
        const pts = 30 + Math.min(40, state.combo * 4);
        state.score += pts;
        p.happyTimer = 0.6;
        soundFX.positive();
        spawnBurst(state, e.x, e.y, '#10B981', 12, 'star');
        state.lastTip = `${t.entityTips[e.kind].title}: ${t.entityTips[e.kind].tip}`;
        spawnText(state, e.x, e.y - 28, `${t.entityTips[e.kind].title} +${pts}`, '#059669');
      }
    }
  }

  // Prune off-screen entities
  state.entities = state.entities.filter((e) => e.x > -140 && !e.collected && !e.cleared);

  // Update particles
  for (const pt of state.particles) {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 260 * dt;
    pt.life -= dt;
    pt.alpha = Math.max(0, pt.life / pt.maxLife);
  }
  state.particles = state.particles.filter((pt) => pt.life > 0);

  // Update floating texts
  for (const ft of state.floatingTexts) {
    ft.y -= 38 * dt;
    ft.life -= dt;
  }
  state.floatingTexts = state.floatingTexts.filter((ft) => ft.life > 0);

  return { gameOver: false };
}

export function getHudSnapshot(state: EngineState): HudSnapshot {
  return {
    hearts: state.hearts,
    maxHearts: state.maxHearts,
    energy: Math.round(state.energy),
    stamina: Math.round(state.stamina),
    nutrition: Math.round(state.nutrition),
    coins: state.coins,
    score: Math.round(state.score),
    distance: Math.round(state.distance),
    positiveCount: state.positiveCount,
    clearedNegativeCount: state.clearedNegativeCount,
    wildLeaps: state.wildLeaps,
    foodsCollected: state.foodsCollected,
    stage: state.stage,
    combo: state.combo,
    lastTip: state.lastTip,
    sweepReady: state.player.sweepCooldown <= 0,
  };
}
