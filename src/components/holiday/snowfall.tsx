'use client';

import { useEffect, useRef } from 'react';

/** How a flake is drawn: three crystal designs, plus a soft round "bokeh" dot for the farthest layer. */
type FlakeShape = 'fern' | 'plate' | 'star' | 'bokeh';

interface Flake {
  x: number;
  y: number;
  /** 0 = far away (small, slow, soft), 1 = close (big, fast, sharp). Fixed for the flake's life, so the draw order stays sorted. */
  depth: number;
  size: number;
  fallSpeed: number;
  opacity: number;
  shape: FlakeShape;
  rotation: number;
  spinSpeed: number;
  /** Phase of the side-to-side tumble that makes a flat crystal look like it turns in 3D. */
  tumble: number;
  tumbleSpeed: number;
  swayPhase: number;
  swaySpeed: number;
}

/** Roughly one flake per this many square pixels, so a phone gets fewer than a wide monitor. */
const PIXELS_PER_FLAKE = 18_000;
const MIN_FLAKES = 30;
const MAX_FLAKES = 110;
/** Sprites are drawn once at this size, then scaled per flake. */
const SPRITE_SIZE = 64;
const CRYSTALS: readonly FlakeShape[] = ['fern', 'plate', 'star'];

type Sprites = Record<FlakeShape, { sharp: HTMLCanvasElement; soft: HTMLCanvasElement }>;

/** The six arms of a snow crystal, with the design's own side branches and tips. */
function traceCrystal(context: CanvasRenderingContext2D, shape: Exclude<FlakeShape, 'bokeh'>, radius: number) {
  context.beginPath();
  for (let arm = 0; arm < 6; arm += 1) {
    context.save();
    context.rotate((arm * Math.PI) / 3);
    context.moveTo(0, 0);
    context.lineTo(0, -radius);
    if (shape === 'fern') {
      for (const [at, length] of [
        [0.42, 0.3],
        [0.68, 0.22],
      ] as const) {
        context.moveTo(0, -radius * at);
        context.lineTo(-radius * length, -radius * (at + length));
        context.moveTo(0, -radius * at);
        context.lineTo(radius * length, -radius * (at + length));
      }
    } else if (shape === 'plate') {
      // A small chevron near each tip.
      context.moveTo(-radius * 0.22, -radius * 0.62);
      context.lineTo(0, -radius * 0.8);
      context.lineTo(radius * 0.22, -radius * 0.62);
    }
    context.restore();
  }
}

/**
 * Draws one sprite: a white crystal over a soft blue-grey outline, so it reads
 * on the site's near-white pages as well as on dark banners. The soft copy is
 * blurred once here, for the far layer, instead of blurring every frame.
 */
function makeSprite(shape: FlakeShape, isSoft: boolean): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = SPRITE_SIZE;
  canvas.height = SPRITE_SIZE;
  const context = canvas.getContext('2d');
  if (!context) return canvas;
  const center = SPRITE_SIZE / 2;
  const radius = SPRITE_SIZE * 0.4;
  if (isSoft) context.filter = 'blur(1.5px)';
  context.translate(center, center);

  if (shape === 'bokeh') {
    const glow = context.createRadialGradient(0, 0, 0, 0, 0, radius * 0.7);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    glow.addColorStop(0.55, 'rgba(226, 236, 248, 0.7)');
    glow.addColorStop(1, 'rgba(148, 163, 184, 0)');
    context.fillStyle = glow;
    context.beginPath();
    context.arc(0, 0, radius * 0.7, 0, Math.PI * 2);
    context.fill();
    return canvas;
  }

  context.lineCap = 'round';
  context.lineJoin = 'round';
  traceCrystal(context, shape, radius);
  context.strokeStyle = 'rgba(100, 116, 139, 0.4)';
  context.lineWidth = SPRITE_SIZE * 0.095;
  context.stroke();
  context.strokeStyle = 'rgba(255, 255, 255, 1)';
  context.lineWidth = SPRITE_SIZE * 0.06;
  context.stroke();
  // A bright core, as if catching the light.
  context.beginPath();
  context.arc(0, 0, SPRITE_SIZE * 0.06, 0, Math.PI * 2);
  context.fillStyle = 'rgba(255, 255, 255, 1)';
  context.fill();
  return canvas;
}

function makeSprites(): Sprites {
  const pair = (shape: FlakeShape) => ({ sharp: makeSprite(shape, false), soft: makeSprite(shape, true) });
  return { fern: pair('fern'), plate: pair('plate'), star: pair('star'), bokeh: pair('bokeh') };
}

function flakeCount(width: number, height: number): number {
  return Math.min(MAX_FLAKES, Math.max(MIN_FLAKES, Math.round((width * height) / PIXELS_PER_FLAKE)));
}

function newFlake(width: number, height: number): Flake {
  // Most flakes are far away, a few are close: that spread is what reads as depth.
  const depth = Math.random() ** 1.6;
  const isFarthest = depth < 0.18;
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    depth,
    size: 7 + depth * 17,
    fallSpeed: 0.35 + depth * 1.15 + Math.random() * 0.2,
    opacity: 0.45 + depth * 0.55,
    shape: isFarthest && Math.random() < 0.6 ? 'bokeh' : CRYSTALS[Math.floor(Math.random() * CRYSTALS.length)]!,
    rotation: Math.random() * Math.PI * 2,
    spinSpeed: (Math.random() - 0.5) * 0.02,
    tumble: Math.random() * Math.PI * 2,
    tumbleSpeed: 0.008 + Math.random() * 0.018,
    swayPhase: Math.random() * Math.PI * 2,
    swaySpeed: 0.005 + Math.random() * 0.01,
  };
}

/**
 * Falling star-shaped snow over the whole page, in three depth layers: far
 * flakes are small, slow and soft, near ones large, quick and sharp, and each
 * one spins and tumbles as it falls. Drawn on one canvas from pre-rendered
 * sprites, so a frame is a handful of image copies rather than dozens of
 * animated elements. It never takes a click, pauses while the tab is hidden
 * and is hidden from screen readers.
 */
export function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const sprites = makeSprites();
    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let frame = 0;
    let time = 0;

    function resize() {
      if (!canvas || !context) return;
      // Capped at 2x: sharper than that costs more than it shows.
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      const wanted = flakeCount(width, height);
      flakes = flakes.slice(0, wanted);
      while (flakes.length < wanted) flakes.push(newFlake(width, height));
      // Far flakes first, so near ones pass in front of them.
      flakes.sort((a, b) => a.depth - b.depth);
    }

    function draw() {
      if (!context) return;
      time += 1;
      // A slow gust that comes and goes; near flakes feel it more (parallax).
      const wind = Math.sin(time * 0.003) * 0.6;
      context.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        flake.y += flake.fallSpeed;
        flake.swayPhase += flake.swaySpeed;
        flake.x += Math.sin(flake.swayPhase) * (0.2 + flake.depth * 0.5) + wind * (0.3 + flake.depth);
        flake.rotation += flake.spinSpeed;
        flake.tumble += flake.tumbleSpeed;

        const half = flake.size / 2;
        if (flake.y - half > height) {
          // Same depth, so the sorted order holds; it re-enters from just above the top.
          flake.y = -half;
          flake.x = Math.random() * width;
        }
        if (flake.x < -half) flake.x = width + half;
        if (flake.x > width + half) flake.x = -half;

        const sprite = flake.depth < 0.3 ? sprites[flake.shape].soft : sprites[flake.shape].sharp;
        context.save();
        context.globalAlpha = flake.opacity;
        context.translate(flake.x, flake.y);
        context.rotate(flake.rotation);
        // Squashing one axis as it tumbles makes the flat crystal look like it turns in space.
        context.scale(0.45 + 0.55 * Math.abs(Math.cos(flake.tumble)), 1);
        context.drawImage(sprite, -half, -half, flake.size, flake.size);
        context.restore();
      }
      frame = window.requestAnimationFrame(draw);
    }

    function onVisibilityChange() {
      window.cancelAnimationFrame(frame);
      if (document.visibilityState === 'visible') frame = window.requestAnimationFrame(draw);
    }

    resize();
    frame = window.requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 h-full w-full" />;
}
