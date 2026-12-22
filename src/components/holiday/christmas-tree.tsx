import { useId } from 'react';
import { cn } from '@/lib/cn';

/** A site colour token as an SVG paint, so the illustration follows the site's palette. */
function paint(token: string, alpha?: number): string {
  return alpha === undefined ? `rgb(var(--${token}))` : `rgb(var(--${token}) / ${alpha})`;
}

type BaubleColor = 'danger' | 'coupon' | 'info' | 'cat-5';
const BAUBLE_COLORS: readonly BaubleColor[] = ['danger', 'coupon', 'info', 'cat-5'];

interface Tier {
  apexY: number;
  baseY: number;
  half: number;
}

const MAIN_X = 100;
/** Top tier first; drawn bottom-up so each upper tier sits over the one below and casts its shadow on it. */
const MAIN_TIERS: readonly Tier[] = [
  { apexY: 24, baseY: 70, half: 28 },
  { apexY: 44, baseY: 104, half: 42 },
  { apexY: 68, baseY: 140, half: 56 },
  { apexY: 94, baseY: 176, half: 70 },
];
const BACK_X = 34;
const BACK_TIERS: readonly Tier[] = [
  { apexY: 70, baseY: 110, half: 18 },
  { apexY: 88, baseY: 138, half: 25 },
  { apexY: 108, baseY: 170, half: 32 },
];

const BAUBLES: readonly { x: number; y: number; color: BaubleColor }[] = [
  { x: 88, y: 62, color: 'danger' },
  { x: 112, y: 58, color: 'coupon' },
  { x: 80, y: 92, color: 'info' },
  { x: 104, y: 96, color: 'cat-5' },
  { x: 122, y: 88, color: 'danger' },
  { x: 70, y: 124, color: 'coupon' },
  { x: 96, y: 128, color: 'danger' },
  { x: 120, y: 126, color: 'info' },
  { x: 138, y: 132, color: 'coupon' },
  { x: 60, y: 160, color: 'cat-5' },
  { x: 84, y: 164, color: 'info' },
  { x: 110, y: 162, color: 'coupon' },
  { x: 134, y: 160, color: 'danger' },
  { x: 152, y: 166, color: 'cat-5' },
];

/** Strands of fairy lights draped across the tiers: start, control and end of each curve. */
const LIGHT_STRANDS: readonly (readonly [number, number, number, number, number, number])[] = [
  [76, 66, 100, 76, 124, 64],
  [66, 100, 100, 112, 134, 98],
  [54, 136, 100, 150, 146, 134],
  [42, 172, 100, 184, 158, 170],
];
const BULBS_PER_STRAND = 6;
const TWINKLE_DELAYS = ['', 'animate-delay-100', 'animate-delay-200', 'animate-delay-300', 'animate-delay-400'] as const;

function quadPoint(strand: (typeof LIGHT_STRANDS)[number], t: number): { x: number; y: number } {
  const [x0, y0, cx, cy, x1, y1] = strand;
  const u = 1 - t;
  return { x: u * u * x0 + 2 * u * t * cx + t * t * x1, y: u * u * y0 + 2 * u * t * cy + t * t * y1 };
}

/** One tier of branches: gently concave sides and a scalloped lower edge, like a real fir. */
function tierPath(cx: number, { apexY, baseY, half }: Tier, scallops = 5): string {
  const height = baseY - apexY;
  const segment = (half * 2) / scallops;
  let d = `M ${cx} ${apexY} Q ${cx + half * 0.35} ${apexY + height * 0.6} ${cx + half} ${baseY}`;
  for (let i = 0; i < scallops; i += 1) {
    const fromX = cx + half - i * segment;
    d += ` Q ${fromX - segment / 2} ${baseY + 6} ${fromX - segment} ${baseY}`;
  }
  return `${d} Q ${cx - half * 0.35} ${apexY + height * 0.6} ${cx} ${apexY} Z`;
}

/** The frosted rim along a tier's scalloped edge. */
function frostPath(cx: number, { baseY, half }: Tier, scallops = 5): string {
  const segment = (half * 2) / scallops;
  let d = `M ${cx + half} ${baseY - 1.5}`;
  for (let i = 0; i < scallops; i += 1) {
    const fromX = cx + half - i * segment;
    d += ` Q ${fromX - segment / 2} ${baseY + 4.5} ${fromX - segment} ${baseY - 1.5}`;
  }
  return d;
}

/** Snow lying on the lit (left) slope of a tier. */
function snowSlopePath(cx: number, { apexY, baseY, half }: Tier): string {
  const height = baseY - apexY;
  return `M ${cx} ${apexY} Q ${cx - half * 0.2} ${apexY + height * 0.35} ${cx - half * 0.6} ${apexY + height * 0.78} Q ${cx - half * 0.28} ${apexY + height * 0.58} ${cx + half * 0.06} ${apexY + height * 0.2} Z`;
}

function FirTree({ cx, tiers, trunk, ids }: { cx: number; tiers: readonly Tier[]; trunk: { y: number; width: number; height: number }; ids: Ids }) {
  const drawOrder = [...tiers].reverse();
  return (
    <>
      <rect x={cx - trunk.width / 2} y={trunk.y} width={trunk.width} height={trunk.height} rx="1.5" fill={`url(#${ids.trunk})`} />
      {drawOrder.map((tier, index) => {
        const isLowest = index === 0;
        return (
          <g key={tier.apexY}>
            {/* The tier above darkens the one below it. */}
            {isLowest ? null : (
              <path d={tierPath(cx, tier)} transform="translate(0 4)" fill={paint('content', 0.28)} filter={`url(#${ids.blur})`} />
            )}
            <path d={tierPath(cx, tier)} fill={`url(#${ids.tier})`} />
            <path d={tierPath(cx, tier)} fill={`url(#${ids.sheen})`} />
            <path d={snowSlopePath(cx, tier)} fill={paint('surface-raised', 0.72)} />
            <path d={frostPath(cx, tier)} fill="none" stroke={paint('info', 0.25)} strokeWidth="3.5" strokeLinecap="round" transform="translate(0 1)" />
            <path d={frostPath(cx, tier)} fill="none" stroke={paint('surface-raised', 0.95)} strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      })}
      {/* Snow cap on the tip. */}
      <path
        d={`M ${cx} ${tiers[0]!.apexY - 1} Q ${cx - 6} ${tiers[0]!.apexY + 8} ${cx - 8} ${tiers[0]!.apexY + 12} Q ${cx} ${tiers[0]!.apexY + 9} ${cx + 7} ${tiers[0]!.apexY + 12} Q ${cx + 4} ${tiers[0]!.apexY + 6} ${cx} ${tiers[0]!.apexY - 1} Z`}
        fill={paint('surface-raised', 0.95)}
      />
    </>
  );
}

interface GiftProps {
  x: number;
  /** Bottom edge of the front face. */
  y: number;
  width: number;
  height: number;
  depth: number;
  color: string;
  ribbon: string;
}

/** A wrapped present seen from slightly above and to the left: front, side and lid, with ribbon and bow. */
function Gift({ x, y, width, height, depth, color, ribbon }: GiftProps) {
  const rise = depth * 0.6;
  const top = y - height;
  const ribbonWidth = width * 0.16;
  const middle = x + width / 2;
  const sidePoints = `${x + width},${top} ${x + width + depth},${top - rise} ${x + width + depth},${y - rise} ${x + width},${y}`;
  const lidPoints = `${x},${top} ${x + depth},${top - rise} ${x + width + depth},${top - rise} ${x + width},${top}`;
  const bowX = middle + depth / 2;
  const bowY = top - rise / 2;
  return (
    <g>
      <rect x={x} y={top} width={width} height={height} fill={color} />
      {/* Light falls from the upper left: the front catches a little, the side sits in shade. */}
      <rect x={x} y={top} width={width} height={height} fill={paint('surface-raised', 0.1)} />
      <polygon points={sidePoints} fill={color} />
      <polygon points={sidePoints} fill={paint('content', 0.3)} />
      <polygon points={lidPoints} fill={color} />
      <polygon points={lidPoints} fill={paint('surface-raised', 0.28)} />
      {/* Ribbon: down the front, across the lid and around the side. */}
      <rect x={middle - ribbonWidth / 2} y={top} width={ribbonWidth} height={height} fill={ribbon} />
      <polygon
        points={`${middle - ribbonWidth / 2},${top} ${middle - ribbonWidth / 2 + depth},${top - rise} ${middle + ribbonWidth / 2 + depth},${top - rise} ${middle + ribbonWidth / 2},${top}`}
        fill={ribbon}
      />
      <polygon
        points={`${x + width},${y - height / 2 - ribbonWidth / 2} ${x + width + depth},${y - height / 2 - ribbonWidth / 2 - rise} ${x + width + depth},${y - height / 2 + ribbonWidth / 2 - rise} ${x + width},${y - height / 2 + ribbonWidth / 2}`}
        fill={ribbon}
      />
      <polygon
        points={`${x + width},${y - height / 2 - ribbonWidth / 2} ${x + width + depth},${y - height / 2 - ribbonWidth / 2 - rise} ${x + width + depth},${y - height / 2 + ribbonWidth / 2 - rise} ${x + width},${y - height / 2 + ribbonWidth / 2}`}
        fill={paint('content', 0.2)}
      />
      {/* Bow */}
      <ellipse cx={bowX - 4} cy={bowY - 2} rx="4.6" ry="2.6" transform={`rotate(-28 ${bowX - 4} ${bowY - 2})`} fill={ribbon} stroke={paint('content', 0.18)} strokeWidth="0.6" />
      <ellipse cx={bowX + 4} cy={bowY - 2} rx="4.6" ry="2.6" transform={`rotate(28 ${bowX + 4} ${bowY - 2})`} fill={ribbon} stroke={paint('content', 0.18)} strokeWidth="0.6" />
      <circle cx={bowX} cy={bowY - 1} r="1.8" fill={ribbon} stroke={paint('content', 0.25)} strokeWidth="0.6" />
    </g>
  );
}

interface Ids {
  tier: string;
  sheen: string;
  trunk: string;
  star: string;
  starGlow: string;
  ground: string;
  blur: string;
  haze: string;
  glow: string;
  bauble: (color: BaubleColor) => string;
}

/**
 * A snowy Christmas scene for a page corner: a shaded fir with frosted
 * branches, glossy baubles, twinkling fairy lights and a glowing star, a
 * misty tree behind it for depth, and wrapped presents on a snow drift.
 * Drawn in the site's own colour tokens. Purely decorative: hidden from
 * screen readers and never takes a click.
 */
export function ChristmasTree({ className }: { className?: string }) {
  // Gradient and filter ids must be unique on the page; useId's colons are not safe inside url(#…).
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const ids: Ids = {
    tier: `${uid}-tier`,
    sheen: `${uid}-sheen`,
    trunk: `${uid}-trunk`,
    star: `${uid}-star`,
    starGlow: `${uid}-star-glow`,
    ground: `${uid}-ground`,
    blur: `${uid}-blur`,
    haze: `${uid}-haze`,
    glow: `${uid}-glow`,
    bauble: (color) => `${uid}-bauble-${color}`,
  };
  // A rounded mound that tapers into the page at both ends, rather than a block.
  const groundPath = 'M0 210 Q 14 192 52 186 Q 96 178 136 186 Q 168 190 180 210 Z';

  return (
    <svg aria-hidden="true" viewBox="0 0 180 210" className={cn('pointer-events-none drop-shadow-xl', className)}>
      <defs>
        <linearGradient id={ids.tier} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={paint('accent')} />
          <stop offset="0.5" stopColor={paint('accent')} />
          <stop offset="1" stopColor={paint('accent-strong')} />
        </linearGradient>
        <linearGradient id={ids.sheen} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={paint('surface-raised')} stopOpacity="0.24" />
          <stop offset="0.45" stopColor={paint('surface-raised')} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={ids.trunk} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={paint('lab-ink')} />
          <stop offset="1" stopColor={paint('coupon-ink')} />
        </linearGradient>
        <linearGradient id={ids.star} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={paint('coupon-soft')} />
          <stop offset="0.45" stopColor={paint('coupon')} />
          <stop offset="1" stopColor={paint('coupon-ink')} />
        </linearGradient>
        <radialGradient id={ids.starGlow}>
          <stop offset="0" stopColor={paint('coupon')} stopOpacity="0.65" />
          <stop offset="1" stopColor={paint('coupon')} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={ids.ground} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={paint('surface-raised')} stopOpacity="0" />
          <stop offset="1" stopColor={paint('info')} stopOpacity="0.16" />
        </linearGradient>
        {BAUBLE_COLORS.map((color) => (
          <radialGradient key={color} id={ids.bauble(color)} cx="0.35" cy="0.3" r="0.75">
            <stop offset="0" stopColor={paint('surface-raised')} stopOpacity="0.95" />
            <stop offset="0.2" stopColor={paint(color)} />
            <stop offset="0.7" stopColor={paint(color)} />
            <stop offset="1" stopColor={paint('content')} stopOpacity="0.75" />
          </radialGradient>
        ))}
        <filter id={ids.blur} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
        <filter id={ids.haze}>
          <feGaussianBlur stdDeviation="0.5" />
        </filter>
        <filter id={ids.glow} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="1.2" result="soft" />
          <feMerge>
            <feMergeNode in="soft" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Misty tree behind, smaller and softer, for depth. */}
      <g opacity="0.72" filter={`url(#${ids.haze})`}>
        <FirTree cx={BACK_X} tiers={BACK_TIERS} trunk={{ y: 166, width: 7, height: 16 }} ids={ids} />
      </g>

      {/* Snow drift */}
      <path d={groundPath} fill={paint('surface-raised')} />
      <path d={groundPath} fill={`url(#${ids.ground})`} />
      <ellipse cx={MAIN_X} cy="188" rx="58" ry="5" fill={paint('content', 0.16)} filter={`url(#${ids.blur})`} />

      <g className="animate-christmas-sway">
        <FirTree cx={MAIN_X} tiers={MAIN_TIERS} trunk={{ y: 170, width: 16, height: 18 }} ids={ids} />

        {LIGHT_STRANDS.map((strand, strandIndex) => (
          <g key={strand.join('-')}>
            <path
              d={`M ${strand[0]} ${strand[1]} Q ${strand[2]} ${strand[3]} ${strand[4]} ${strand[5]}`}
              fill="none"
              stroke={paint('coupon-ink', 0.55)}
              strokeWidth="0.7"
            />
            {Array.from({ length: BULBS_PER_STRAND }, (_, bulbIndex) => {
              const point = quadPoint(strand, (bulbIndex + 0.5) / BULBS_PER_STRAND);
              return (
                <circle
                  key={bulbIndex}
                  cx={point.x}
                  cy={point.y + 1.4}
                  r="1.5"
                  fill={paint('coupon-soft')}
                  filter={`url(#${ids.glow})`}
                  className={cn('animate-christmas-twinkle', TWINKLE_DELAYS[(bulbIndex + strandIndex) % TWINKLE_DELAYS.length])}
                />
              );
            })}
          </g>
        ))}

        {BAUBLES.map((bauble) => (
          <g key={`${bauble.x}-${bauble.y}`}>
            <rect x={bauble.x - 1.2} y={bauble.y - 6} width="2.4" height="2.2" rx="0.5" fill={paint('coupon-ink')} />
            <circle cx={bauble.x} cy={bauble.y} r="4.3" fill={`url(#${ids.bauble(bauble.color)})`} />
          </g>
        ))}
      </g>

      {/* Star with a pulsing glow */}
      <circle cx={MAIN_X} cy="17" r="17" fill={`url(#${ids.starGlow})`} className="animate-christmas-twinkle" />
      <polygon
        points="100,4 103.4,13.2 113.2,13.4 105.4,19.4 108.2,28.8 100,23.2 91.8,28.8 94.6,19.4 86.8,13.4 96.6,13.2"
        fill={`url(#${ids.star})`}
        stroke={paint('coupon-ink', 0.6)}
        strokeWidth="0.6"
        strokeLinejoin="round"
      />

      {/* Presents in front, back to front, each with a soft shadow on the snow. */}
      <ellipse cx="60" cy="201" rx="22" ry="3.5" fill={paint('content', 0.18)} filter={`url(#${ids.blur})`} />
      <ellipse cx="137" cy="203" rx="19" ry="3.2" fill={paint('content', 0.18)} filter={`url(#${ids.blur})`} />
      <ellipse cx="86" cy="205" rx="14" ry="2.6" fill={paint('content', 0.18)} filter={`url(#${ids.blur})`} />
      <Gift x={40} y={200} width={30} height={22} depth={10} color={paint('danger')} ribbon={paint('coupon')} />
      <Gift x={120} y={202} width={26} height={18} depth={9} color={paint('info')} ribbon={paint('surface-raised')} />
      <Gift x={74} y={205} width={20} height={14} depth={7} color={paint('coupon')} ribbon={paint('danger')} />
    </svg>
  );
}
