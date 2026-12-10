import {
  EntityKind,
  FloatingText,
  Language,
  OutfitOption,
  Particle,
  PlayerActor,
  WorldEntity,
} from './types';

export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 560;
export const GROUND_Y = 448;

interface StagePalette {
  skyTop: string;
  skyBottom: string;
  sunColor: string;
  hillFar: string;
  hillNear: string;
  grassTop: string;
  roadMain: string;
  roadEdge: string;
}

const STAGE_PALETTES: StagePalette[] = [
  {
    skyTop: '#CFEFFF',
    skyBottom: '#F5FBFF',
    sunColor: '#FDE047',
    hillFar: '#B7E4C7',
    hillNear: '#74C69D',
    grassTop: '#40916C',
    roadMain: '#E8DFCA',
    roadEdge: '#C7B89B',
  },
  {
    skyTop: '#BDE0FE',
    skyBottom: '#EDF6F9',
    sunColor: '#FACC15',
    hillFar: '#A3D9A5',
    hillNear: '#52B788',
    grassTop: '#2D6A4F',
    roadMain: '#E2D4B7',
    roadEdge: '#B8A583',
  },
  {
    skyTop: '#FDE68A',
    skyBottom: '#FEF3C7',
    sunColor: '#FB923C',
    hillFar: '#A7F3D0',
    hillNear: '#34D399',
    grassTop: '#059669',
    roadMain: '#E6D5C3',
    roadEdge: '#C0A993',
  },
  {
    skyTop: '#DDD6FE',
    skyBottom: '#FEF2F2',
    sunColor: '#FBBF24',
    hillFar: '#99F6E4',
    hillNear: '#2DD4BF',
    grassTop: '#0F766E',
    roadMain: '#E5DDD5',
    roadEdge: '#B8ACA0',
  },
];

export function drawWorldBackground(
  ctx: CanvasRenderingContext2D,
  scrollX: number,
  stage: number,
  time: number
) {
  const palette = STAGE_PALETTES[(stage - 1) % STAGE_PALETTES.length];

  // Sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  skyGrad.addColorStop(0, palette.skyTop);
  skyGrad.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, WORLD_WIDTH, GROUND_Y);

  // Smiling warm sun
  const sunX = 1120;
  const sunY = 92;
  ctx.save();
  ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 58 + Math.sin(time * 2) * 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = palette.sunColor;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 38, 0, Math.PI * 2);
  ctx.fill();

  // Friendly sun face
  ctx.fillStyle = '#92400E';
  ctx.beginPath();
  ctx.arc(sunX - 11, sunY - 5, 3, 0, Math.PI * 2);
  ctx.arc(sunX + 11, sunY - 5, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(sunX, sunY + 2, 10, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();

  // Fluffy drifting clouds
  const cloudSpeed = scrollX * 0.12;
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 310 - cloudSpeed) % (WORLD_WIDTH + 220)) + (i * 310 - cloudSpeed < -120 ? WORLD_WIDTH + 220 : 0);
    const wrappedX = ((cx % (WORLD_WIDTH + 240)) + (WORLD_WIDTH + 240)) % (WORLD_WIDTH + 240) - 120;
    const cy = 66 + (i % 3) * 36;
    drawCloud(ctx, wrappedX, cy, 0.8 + (i % 2) * 0.28);
  }

  // Far hills
  ctx.fillStyle = palette.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= WORLD_WIDTH + 40; x += 40) {
    const h = Math.sin((x + scrollX * 0.18) * 0.0045) * 44 + Math.cos((x + scrollX * 0.18) * 0.002) * 24;
    ctx.lineTo(x, GROUND_Y - 120 + h);
  }
  ctx.lineTo(WORLD_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Near hills
  ctx.fillStyle = palette.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= WORLD_WIDTH + 40; x += 40) {
    const h = Math.sin((x + scrollX * 0.34) * 0.0065 + 1.2) * 30 + Math.cos((x + scrollX * 0.34) * 0.003) * 18;
    ctx.lineTo(x, GROUND_Y - 68 + h);
  }
  ctx.lineTo(WORLD_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Village huts & trees in midground
  const propStep = 340;
  const startProp = Math.floor((scrollX * 0.55) / propStep) - 1;
  for (let i = startProp; i < startProp + 6; i++) {
    const px = i * propStep - scrollX * 0.55;
    if (i % 2 === 0) {
      drawVillageHut(ctx, px + 90, GROUND_Y - 16);
    } else {
      drawTree(ctx, px + 140, GROUND_Y - 12, 1.0);
    }
  }

  // Roadside grass strip
  ctx.fillStyle = palette.grassTop;
  ctx.fillRect(0, GROUND_Y - 18, WORLD_WIDTH, 20);

  // Wildflowers along grass edge
  const flowerStep = 95;
  const fStart = Math.floor((scrollX * 0.85) / flowerStep) - 1;
  const flowerColors = ['#F43F5E', '#FBBF24', '#FFFFFF', '#FB923C'];
  for (let i = fStart; i < fStart + 16; i++) {
    const fx = i * flowerStep - scrollX * 0.85;
    const fy = GROUND_Y - 10 + ((i * 17) % 7);
    ctx.fillStyle = flowerColors[Math.abs(i) % flowerColors.length];
    ctx.beginPath();
    ctx.arc(fx, fy, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(fx, fy, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Road surface
  ctx.fillStyle = palette.roadMain;
  ctx.fillRect(0, GROUND_Y, WORLD_WIDTH, WORLD_HEIGHT - GROUND_Y);

  // Road top border & cobblestones
  ctx.fillStyle = palette.roadEdge;
  ctx.fillRect(0, GROUND_Y, WORLD_WIDTH, 8);

  // Zebra crossing & road lane stripes (scrolling 1:1 with player speed)
  const stripeStep = 520;
  const sStart = Math.floor(scrollX / stripeStep) - 1;
  for (let i = sStart; i < sStart + 5; i++) {
    const sx = i * stripeStep - scrollX;
    // Crosswalk bands
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    for (let b = 0; b < 4; b++) {
      ctx.beginPath();
      ctx.roundRect(sx + 80, GROUND_Y + 20 + b * 22, 68, 12, 4);
      ctx.fill();
    }
    // Dashed center line
    ctx.fillStyle = 'rgba(180, 155, 115, 0.45)';
    ctx.beginPath();
    ctx.roundRect(sx + 250, GROUND_Y + 52, 70, 8, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(sx + 370, GROUND_Y + 52, 70, 8, 4);
    ctx.fill();
  }
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.arc(24, -8, 28, 0, Math.PI * 2);
  ctx.arc(52, 0, 22, 0, Math.PI * 2);
  ctx.arc(26, 8, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawVillageHut(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  // Wall
  ctx.fillStyle = '#FEF3C7';
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 2;
  ctx.fillRect(-34, -44, 68, 44);
  ctx.strokeRect(-34, -44, 68, 44);
  // Door
  ctx.fillStyle = '#B45309';
  ctx.fillRect(-10, -26, 20, 26);
  // Thatched roof
  ctx.fillStyle = '#D97706';
  ctx.beginPath();
  ctx.moveTo(-44, -42);
  ctx.lineTo(0, -78);
  ctx.lineTo(44, -42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawTree(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Trunk
  ctx.fillStyle = '#78350F';
  ctx.fillRect(-8, -50, 16, 50);
  // Canopy
  ctx.fillStyle = '#2D6A4F';
  ctx.beginPath();
  ctx.arc(0, -72, 34, 0, Math.PI * 2);
  ctx.arc(-22, -55, 24, 0, Math.PI * 2);
  ctx.arc(22, -55, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#40916C';
  ctx.beginPath();
  ctx.arc(-6, -78, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawGirl(
  ctx: CanvasRenderingContext2D,
  player: PlayerActor,
  outfit: OutfitOption,
  lang: Language,
  time: number
) {
  const { x, y, scaleX, scaleY, runCycle, isGrounded, invincibleTimer, sweepTimer, spottedThreat, happyTimer } =
    player;

  // Ground shadow
  const heightAboveGround = Math.max(0, GROUND_Y - (y + player.height / 2));
  const shadowScale = Math.max(0.35, 1 - heightAboveGround / 260);
  ctx.save();
  ctx.fillStyle = `rgba(26, 46, 34, ${0.22 * shadowScale})`;
  ctx.beginPath();
  ctx.ellipse(x, GROUND_Y + 12, 28 * shadowScale, 8 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Blink during invincibility
  if (invincibleTimer > 0 && Math.floor(invincibleTimer * 16) % 2 === 0) {
    ctx.save();
    ctx.globalAlpha = 0.45;
  } else {
    ctx.save();
  }

  ctx.translate(x, y);
  ctx.scale(scaleX, scaleY);

  // Sweep wave aura when sweeping away negative items
  if (sweepTimer > 0) {
    const progress = 1 - sweepTimer / 0.34;
    ctx.save();
    const grad = ctx.createRadialGradient(34, 0, 10, 56, 0, 95);
    grad.addColorStop(0, 'rgba(16, 185, 129, 0.55)');
    grad.addColorStop(0.6, 'rgba(56, 189, 248, 0.35)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(38 + progress * 48, 0, 88, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.lineTo(20, 0);
    ctx.closePath();
    ctx.fill();

    // Sparkle sweep lines
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(28 + progress * 35, i * 16, 48, -0.5, 0.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  const legSwing = isGrounded ? Math.sin(runCycle) * 16 : 12;
  const armSwing = isGrounded ? Math.cos(runCycle) * 14 : -18;

  // Back leg
  ctx.strokeStyle = '#8D5524';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 18);
  ctx.lineTo(-4 - legSwing * 0.7, 36);
  ctx.stroke();
  // Shoe
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.ellipse(-4 - legSwing * 0.7 + 4, 38, 7, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Flying braids behind head
  const braidBounce = Math.sin(runCycle * 1.2) * 5 + (isGrounded ? 0 : 8);
  ctx.strokeStyle = '#1C1917';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-12, -24);
  ctx.quadraticCurveTo(-28, -22 + braidBounce * 0.5, -36, -12 + braidBounce);
  ctx.stroke();
  // Ribbon bow
  ctx.fillStyle = outfit.ribbonColor;
  ctx.beginPath();
  ctx.arc(-34, -13 + braidBounce, 5, 0, Math.PI * 2);
  ctx.fill();

  // Dress / Frock
  ctx.fillStyle = outfit.dressColor;
  ctx.strokeStyle = '#1A2E22';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-12, -10);
  ctx.lineTo(12, -10);
  ctx.lineTo(22, 22);
  ctx.quadraticCurveTo(0, 27, -22, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dress decorative trim
  ctx.strokeStyle = outfit.trimColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-18, 17);
  ctx.quadraticCurveTo(0, 22, 18, 17);
  ctx.stroke();

  // Front leg
  ctx.strokeStyle = '#A06230';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(5, 18);
  ctx.lineTo(5 + legSwing * 0.85, 36);
  ctx.stroke();
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.ellipse(5 + legSwing * 0.85 + 4, 38, 7, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Front arm
  ctx.strokeStyle = '#A06230';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(4, -4);
  if (sweepTimer > 0) {
    ctx.lineTo(28, -10);
  } else if (!isGrounded) {
    ctx.lineTo(18, -22);
  } else {
    ctx.lineTo(12 + armSwing * 0.7, 10);
  }
  ctx.stroke();

  // Head
  ctx.fillStyle = '#C68642';
  ctx.strokeStyle = '#1A2E22';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, -25, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair cap
  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.arc(-2, -28, 17, Math.PI * 0.85, Math.PI * 1.95);
  ctx.quadraticCurveTo(6, -34, -10, -24);
  ctx.closePath();
  ctx.fill();

  // Cute bindi dot
  ctx.fillStyle = '#E11D48';
  ctx.beginPath();
  ctx.arc(9, -28, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheek
  ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
  ctx.beginPath();
  ctx.ellipse(5, -20, 4, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expressive Eye
  ctx.fillStyle = '#111827';
  if (spottedThreat) {
    // Wide alert eye when spotting tiger or lion
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(8, -25, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(9, -25, 2.3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(8, -25, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(9, -26, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Smile or surprised "O" mouth
  ctx.strokeStyle = '#7C2D12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (spottedThreat) {
    ctx.fillStyle = '#991B1B';
    ctx.arc(8, -17, 2.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (happyTimer > 0) {
    ctx.arc(7, -19, 5, 0.1 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else {
    ctx.arc(7, -20, 4, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  // Thought bubble alert when spotting Tiger or Lion!
  if (spottedThreat) {
    const label =
      spottedThreat === 'tiger'
        ? lang === 'bn'
          ? 'বাঘ! লাফ!'
          : 'Tiger! Jump!'
        : lang === 'bn'
          ? 'সিংহ! লাফ!'
          : 'Lion! Jump!';
    const pulse = 1 + Math.sin(time * 18) * 0.05;
    ctx.save();
    ctx.translate(18, -62);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#FEF3C7';
    ctx.strokeStyle = '#EA580C';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-48, -18, 96, 28, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#9A3412';
    ctx.font = '700 13px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, -4);
    ctx.restore();
  }

  ctx.restore();
}

export function drawEntity(
  ctx: CanvasRenderingContext2D,
  entity: WorldEntity,
  lang: Language,
  time: number
) {
  if (entity.collected || entity.cleared) return;

  const { kind, x, y, bobPhase } = entity;
  if (kind === 'tiger') {
    drawTiger(ctx, x, y, bobPhase, time, lang);
    return;
  }
  if (kind === 'lion') {
    drawLion(ctx, x, y, bobPhase, time, lang);
    return;
  }

  const floatY = y + Math.sin(time * 4 + bobPhase) * 5;

  // Ground shadow for low collectibles
  if (GROUND_Y - floatY < 130) {
    ctx.fillStyle = 'rgba(26, 46, 34, 0.14)';
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y + 8, 16, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (kind === 'coin') {
    drawCoin(ctx, x, floatY, time + bobPhase);
    return;
  }

  if (kind === 'heart') {
    drawHeartPickup(ctx, x, floatY, time + bobPhase);
    return;
  }

  if (kind.startsWith('neg_')) {
    drawNegativeItem(ctx, kind, x, floatY, lang, time);
    return;
  }

  // Healthy Foods & Positive Items
  drawPositiveOrFoodItem(ctx, kind, x, floatY, time);
}

function drawTiger(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  phase: number,
  time: number,
  lang: Language
) {
  const bounce = Math.abs(Math.sin(time * 7 + phase)) * 5;
  ctx.save();
  // Shadow
  ctx.fillStyle = 'rgba(26, 46, 34, 0.24)';
  ctx.beginPath();
  ctx.ellipse(x, GROUND_Y + 12, 42, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(x, y - bounce);

  // Tail
  ctx.strokeStyle = '#F97316';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(32, 0);
  ctx.quadraticCurveTo(54, -20 + Math.sin(time * 9) * 8, 46, -34);
  ctx.stroke();

  // Legs
  const pawStep = Math.sin(time * 10 + phase) * 8;
  ctx.fillStyle = '#EA580C';
  ctx.beginPath();
  ctx.roundRect(-26 + pawStep, 12, 12, 22, 6);
  ctx.roundRect(14 - pawStep, 12, 12, 22, 6);
  ctx.fill();

  // Body
  ctx.fillStyle = '#FB923C';
  ctx.strokeStyle = '#431407';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(2, 4, 36, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // White belly
  ctx.fillStyle = '#FFF7ED';
  ctx.beginPath();
  ctx.ellipse(2, 15, 22, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiger stripes
  ctx.strokeStyle = '#1C1917';
  ctx.lineWidth = 3.5;
  for (let s = -14; s <= 20; s += 11) {
    ctx.beginPath();
    ctx.moveTo(s, -15);
    ctx.lineTo(s - 3, 2);
    ctx.stroke();
  }

  // Head
  ctx.fillStyle = '#FB923C';
  ctx.strokeStyle = '#431407';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(-28, -10, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Ears
  ctx.fillStyle = '#FB923C';
  ctx.beginPath();
  ctx.arc(-39, -25, 6.5, 0, Math.PI * 2);
  ctx.arc(-18, -26, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Face patch & eyes
  ctx.fillStyle = '#FFF7ED';
  ctx.beginPath();
  ctx.ellipse(-32, -5, 10, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.arc(-35, -13, 2.8, 0, Math.PI * 2);
  ctx.arc(-24, -13, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Nose
  ctx.fillStyle = '#E11D48';
  ctx.beginPath();
  ctx.arc(-34, -7, 3, 0, Math.PI * 2);
  ctx.fill();

  // Small label badge above tiger
  ctx.fillStyle = '#FFF7ED';
  ctx.strokeStyle = '#EA580C';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-24, -52, 48, 20, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#9A3412';
  ctx.font = '700 12px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(lang === 'bn' ? 'বাঘ' : 'Tiger', 0, -42);

  ctx.restore();
}

function drawLion(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  phase: number,
  time: number,
  lang: Language
) {
  const bounce = Math.abs(Math.sin(time * 6.2 + phase)) * 5;
  ctx.save();
  // Shadow
  ctx.fillStyle = 'rgba(26, 46, 34, 0.24)';
  ctx.beginPath();
  ctx.ellipse(x, GROUND_Y + 12, 45, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(x, y - bounce);

  // Tail with tuft
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(34, 2);
  ctx.quadraticCurveTo(56, -16 + Math.cos(time * 8) * 7, 50, -30);
  ctx.stroke();
  ctx.fillStyle = '#78350F';
  ctx.beginPath();
  ctx.arc(50, -32, 6, 0, Math.PI * 2);
  ctx.fill();

  // Paws
  const step = Math.sin(time * 9 + phase) * 7;
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.roundRect(-26 + step, 12, 13, 22, 6);
  ctx.roundRect(14 - step, 12, 13, 22, 6);
  ctx.fill();

  // Body
  ctx.fillStyle = '#FBBF24';
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(4, 4, 36, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Fluffy Mane
  ctx.fillStyle = '#B45309';
  ctx.strokeStyle = '#451A03';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const mx = -26 + Math.cos(angle) * 26;
    const my = -10 + Math.sin(angle) * 26;
    ctx.arc(mx, my, 9, 0, Math.PI * 2);
  }
  ctx.fill();

  // Face inside mane
  ctx.fillStyle = '#FBBF24';
  ctx.beginPath();
  ctx.arc(-28, -10, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eyes & snout
  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.arc(-34, -13, 2.7, 0, Math.PI * 2);
  ctx.arc(-23, -13, 2.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#78350F';
  ctx.beginPath();
  ctx.moveTo(-33, -7);
  ctx.lineTo(-27, -7);
  ctx.lineTo(-30, -3);
  ctx.closePath();
  ctx.fill();

  // Label badge
  ctx.fillStyle = '#FEF3C7';
  ctx.strokeStyle = '#B45309';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-26, -56, 52, 20, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#78350F';
  ctx.font = '700 12px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(lang === 'bn' ? 'সিংহ' : 'Lion', 0, -46);

  ctx.restore();
}

function drawCoin(ctx: CanvasRenderingContext2D, x: number, y: number, phase: number) {
  const spin = Math.max(0.25, Math.abs(Math.cos(phase * 3.5)));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(spin, 1);

  ctx.fillStyle = '#F59E0B';
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#B45309';
  ctx.font = '700 13px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('৳', 0, 1);
  ctx.restore();
}

function drawHeartPickup(ctx: CanvasRenderingContext2D, x: number, y: number, phase: number) {
  const beat = 1 + Math.sin(phase * 5) * 0.08;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(beat, beat);

  ctx.fillStyle = 'rgba(244, 63, 94, 0.18)';
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#E11D48';
  ctx.strokeStyle = '#881337';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.bezierCurveTo(-20, 0, -20, -16, -9, -16);
  ctx.bezierCurveTo(-2, -16, 0, -9, 0, -9);
  ctx.bezierCurveTo(0, -9, 2, -16, 9, -16);
  ctx.bezierCurveTo(20, -16, 20, 0, 0, 14);
  ctx.fill();
  ctx.stroke();

  // Shine
  ctx.fillStyle = '#FFE4E6';
  ctx.beginPath();
  ctx.arc(-7, -8, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawPositiveOrFoodItem(
  ctx: CanvasRenderingContext2D,
  kind: EntityKind,
  x: number,
  y: number,
  time: number
) {
  const isPositiveTrait = kind.startsWith('positive_');
  ctx.save();
  ctx.translate(x, y);

  // Soft aura circle
  ctx.fillStyle = isPositiveTrait ? 'rgba(16, 185, 129, 0.18)' : 'rgba(251, 191, 36, 0.2)';
  ctx.beginPath();
  ctx.arc(0, 0, 26 + Math.sin(time * 4) * 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = isPositiveTrait ? '#059669' : '#D97706';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  switch (kind) {
    case 'food_apple': {
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.arc(0, 3, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#16A34A';
      ctx.beginPath();
      ctx.ellipse(4, -10, 6, 3, -0.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'food_carrot': {
      ctx.fillStyle = '#EA580C';
      ctx.beginPath();
      ctx.moveTo(-7, -4);
      ctx.lineTo(7, -4);
      ctx.lineTo(0, 13);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#16A34A';
      ctx.fillRect(-3, -11, 6, 7);
      break;
    }
    case 'food_milk': {
      ctx.fillStyle = '#EFF6FF';
      ctx.strokeStyle = '#2563EB';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-7, -8, 14, 20, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2563EB';
      ctx.fillRect(-5, -12, 10, 4);
      break;
    }
    case 'food_banana': {
      ctx.strokeStyle = '#CA8A04';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-2, -2, 11, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 5;
      ctx.stroke();
      break;
    }
    case 'food_egg': {
      ctx.fillStyle = '#FEF3C7';
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 1, 9, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'positive_book': {
      ctx.fillStyle = '#2563EB';
      ctx.beginPath();
      ctx.roundRect(-11, -9, 22, 18, 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-8, -6, 7, 12);
      ctx.fillRect(1, -6, 7, 12);
      break;
    }
    case 'positive_water': {
      ctx.fillStyle = '#0EA5E9';
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.bezierCurveTo(10, 0, 10, 12, 0, 12);
      ctx.bezierCurveTo(-10, 12, -10, 0, 0, -12);
      ctx.fill();
      break;
    }
    case 'positive_smile': {
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#78350F';
      ctx.beginPath();
      ctx.arc(-4, -3, 1.8, 0, Math.PI * 2);
      ctx.arc(4, -3, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 1, 6, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      break;
    }
    case 'positive_clean': {
      ctx.fillStyle = '#10B981';
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.quadraticCurveTo(12, -4, 0, 12);
      ctx.quadraticCurveTo(-12, -4, 0, -12);
      ctx.fill();
      break;
    }
    default:
      break;
  }

  ctx.restore();
}

function drawNegativeItem(
  ctx: CanvasRenderingContext2D,
  kind: EntityKind,
  x: number,
  y: number,
  lang: Language,
  time: number
) {
  ctx.save();
  ctx.translate(x, y);

  // Dashed purple/slate hazard ring
  ctx.strokeStyle = '#7E22CE';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.arc(0, 0, 26, time * 1.5, time * 1.5 + Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#FAF5FF';
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();

  if (kind === 'neg_junk') {
    // Soda & burger junk symbol with X
    ctx.fillStyle = '#9333EA';
    ctx.beginPath();
    ctx.roundRect(-9, -6, 18, 16, 3);
    ctx.fill();
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(-7, -11, 14, 5);
  } else if (kind === 'neg_trash') {
    // Litter bag
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(0, 4, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-5, -11, 10, 7);
  } else {
    // Dark smog cloud
    ctx.fillStyle = '#64748B';
    ctx.beginPath();
    ctx.arc(-6, 2, 8, 0, Math.PI * 2);
    ctx.arc(5, 0, 9, 0, Math.PI * 2);
    ctx.arc(0, -6, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Clear "Sweep!" tag above negative item
  ctx.fillStyle = '#581C87';
  ctx.beginPath();
  ctx.roundRect(-26, -42, 52, 18, 5);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 11px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(lang === 'bn' ? 'সরাও!' : 'Sweep!', 0, -33);

  ctx.restore();
}

export function drawParticlesAndTexts(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  texts: FloatingText[]
) {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle = p.color;
    ctx.translate(p.x, p.y);
    if (p.shape === 'star') {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const outer = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const inner = outer + Math.PI / 5;
        ctx.lineTo(Math.cos(outer) * p.radius, Math.sin(outer) * p.radius);
        ctx.lineTo(Math.cos(inner) * (p.radius * 0.45), Math.sin(inner) * (p.radius * 0.45));
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  for (const t of texts) {
    const progress = 1 - t.life / t.maxLife;
    const alpha = progress > 0.65 ? (1 - progress) / 0.35 : 1;
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.font = '700 17px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.strokeText(t.text, t.x, t.y);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, t.x, t.y);
    ctx.restore();
  }
}
