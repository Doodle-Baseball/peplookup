import { useId, type ReactElement } from 'react';
import { cn } from '@/lib/cn';

/**
 * Drawn as inline SVG rather than flag emoji, because Windows browsers render
 * flag emoji as two plain letters ("US") instead of a flag.
 */

/** Points for an n-pointed star centred on (cx, cy). */
function starPoints(cx: number, cy: number, outerRadius: number, innerRadius: number, points: number): string {
  return Array.from({ length: points * 2 }, (_, index) => {
    const radius = index % 2 === 0 ? outerRadius : innerRadius;
    const angle = (Math.PI / points) * index - Math.PI / 2;
    return `${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`;
  }).join(' ');
}

const US_STRIPE_HEIGHT = 20 / 13;
const US_STARS = Array.from({ length: 9 }, (_, row) =>
  Array.from({ length: row % 2 === 0 ? 6 : 5 }, (_, column) => ({
    x: (row % 2 === 0 ? 1 : 2) + column * 2,
    y: 0.6 + row * 1.2,
  })),
).flat();

function UnitedStatesFlag() {
  return (
    <svg viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
      {/* Thirteen stripes in a 16px-tall icon fall between pixels and smear
          into pink; crisp edges snap each one to a whole pixel. */}
      <g shapeRendering="crispEdges">
        <rect width="30" height="20" fill="#B22234" />
        {[1, 3, 5, 7, 9, 11].map((stripe) => (
          <rect key={stripe} y={stripe * US_STRIPE_HEIGHT} width="30" height={US_STRIPE_HEIGHT} fill="#FFFFFF" />
        ))}
        <rect width="12" height={7 * US_STRIPE_HEIGHT} fill="#3C3B6E" />
      </g>
      {US_STARS.map(({ x, y }) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="0.42" fill="#FFFFFF" />
      ))}
    </svg>
  );
}

/** The Union Jack, drawn on a 60×30 grid; sized by the caller. */
function UnionJack(props: { x?: number; y?: number; width?: number | string; height?: number | string }) {
  const id = useId();
  const fieldClip = `${id}-field`;
  const diagonalClip = `${id}-diagonal`;
  return (
    <svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" {...props}>
      <clipPath id={fieldClip}>
        <path d="M0,0 v30 h60 v-30 z" />
      </clipPath>
      <clipPath id={diagonalClip}>
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <g clipPath={`url(#${fieldClip})`}>
        <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#FFFFFF" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#${diagonalClip})`} stroke="#C8102E" strokeWidth="4" />
        <path d="M30,0 v30 M0,15 h60" stroke="#FFFFFF" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </svg>
  );
}

function UnitedKingdomFlag() {
  return <UnionJack width="100%" height="100%" />;
}

function CanadaFlag() {
  return (
    <svg viewBox="0 0 9600 4800" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
      <path fill="#D52B1E" d="m0 0h2400l99 99h4602l99-99h2400v4800h-2400l-99-99h-4602l-99 99H0z" />
      <path
        fill="#FFFFFF"
        d="m2400 0h4800v4800h-4800zm2490 4430-45-863a95 95 0 0 1 111-98l859 151-116-320a65 65 0 0 1 20-73l941-762-212-99a65 65 0 0 1-34-79l186-572-542 115a65 65 0 0 1-73-38l-105-247-423 454a65 65 0 0 1-111-57l204-1052-327 189a65 65 0 0 1-91-27l-332-652-332 652a65 65 0 0 1-91 27l-327-189 204 1052a65 65 0 0 1-111 57l-423-454-105 247a65 65 0 0 1-73 38l-542-115 186 572a65 65 0 0 1-34 79l-212 99 941 762a65 65 0 0 1 20 73l-116 320 859-151a95 95 0 0 1 111 98l-45 863z"
      />
    </svg>
  );
}

function AustraliaFlag() {
  return (
    <svg viewBox="0 0 45 30" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
      <rect width="45" height="30" fill="#012169" />
      <UnionJack x={0} y={0} width={22.5} height={15} />
      <polygon points={starPoints(11.25, 22.5, 4.2, 1.8, 7)} fill="#FFFFFF" />
      <polygon points={starPoints(33.75, 5, 1.9, 0.8, 7)} fill="#FFFFFF" />
      <polygon points={starPoints(27.5, 13.5, 1.9, 0.8, 7)} fill="#FFFFFF" />
      <polygon points={starPoints(39.5, 11.5, 1.9, 0.8, 7)} fill="#FFFFFF" />
      <polygon points={starPoints(36.5, 16.8, 1.1, 0.45, 5)} fill="#FFFFFF" />
      <polygon points={starPoints(33.75, 25, 1.9, 0.8, 7)} fill="#FFFFFF" />
    </svg>
  );
}

function GermanyFlag() {
  return (
    <svg viewBox="0 0 3 2" preserveAspectRatio="none" className="h-full w-full" shapeRendering="crispEdges">
      <rect width="3" height="0.67" fill="#000000" />
      <rect y="0.66" width="3" height="0.68" fill="#DD0000" />
      <rect y="1.33" width="3" height="0.67" fill="#FFCE00" />
    </svg>
  );
}

function FranceFlag() {
  return (
    <svg viewBox="0 0 3 2" preserveAspectRatio="none" className="h-full w-full" shapeRendering="crispEdges">
      <rect width="1.01" height="2" fill="#002654" />
      <rect x="1" width="1.01" height="2" fill="#FFFFFF" />
      <rect x="2" width="1" height="2" fill="#ED2939" />
    </svg>
  );
}

const EU_STARS = Array.from({ length: 12 }, (_, index) => {
  const angle = (Math.PI / 6) * index;
  return { x: 15 + 6 * Math.sin(angle), y: 10 - 6 * Math.cos(angle) };
});

function EuropeanUnionFlag() {
  return (
    <svg viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
      <rect width="30" height="20" fill="#003399" />
      {EU_STARS.map(({ x, y }) => (
        <polygon key={`${x}-${y}`} points={starPoints(x, y, 1.1, 0.45, 5)} fill="#FFCC00" />
      ))}
    </svg>
  );
}

const FLAGS: Readonly<Record<string, () => ReactElement>> = {
  'United States': UnitedStatesFlag,
  'United Kingdom': UnitedKingdomFlag,
  Canada: CanadaFlag,
  Australia: AustraliaFlag,
  Germany: GermanyFlag,
  France: FranceFlag,
  'European Union': EuropeanUnionFlag,
};

export function hasCountryFlag(country: string): boolean {
  return country in FLAGS;
}

/**
 * A country's flag with a glossy, raised finish. Decorative: the caller shows
 * or announces the country's name. Renders nothing for a country without a flag.
 */
export function CountryFlag({ country, className }: { country: string; className?: string }) {
  const Flag = FLAGS[country];
  if (!Flag) return null;
  return (
    <span aria-hidden="true" className={cn('flag-3d relative inline-block h-4 w-6 shrink-0 overflow-hidden rounded-sm', className)}>
      <Flag />
    </span>
  );
}
