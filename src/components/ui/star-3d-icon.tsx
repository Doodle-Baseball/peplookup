import { cn } from '@/lib/cn';

const CENTER = { x: 12, y: 12.3 };

/** The five tips of the star, each with the inner corners either side of it (same shape as StarIcon). */
const POINTS = [
  { tip: [12, 2.5], before: [9.1, 8.4], after: [14.9, 8.4] },
  { tip: [21.4, 9.35], before: [14.9, 8.4], after: [16.7, 13.93] },
  { tip: [17.81, 20.4], before: [16.7, 13.93], after: [12, 17.35] },
  { tip: [6.19, 20.4], before: [12, 17.35], after: [7.3, 13.93] },
  { tip: [2.6, 9.35], before: [7.3, 13.93], after: [9.1, 8.4] },
] as const;

const STAR_PATH = 'M12 2.5l2.9 5.9 6.5.95-4.7 4.58 1.11 6.47L12 17.35 6.19 20.4 7.3 13.93 2.6 9.35l6.5-.95L12 2.5z';

const facet = (corner: readonly [number, number], tip: readonly [number, number]) =>
  `${CENTER.x},${CENTER.y} ${corner[0]},${corner[1]} ${tip[0]},${tip[1]}`;

/**
 * A bevelled star: each point is split along its ridge into a lit face and a
 * shaded face, so it reads as raised. Takes its colour from `currentColor`,
 * so it drops in wherever a flat StarIcon was. Decorative.
 */
export function Star3DIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn('star-3d', className)}>
      <path d={STAR_PATH} fill="currentColor" />
      {POINTS.map(({ tip, before, after }) => (
        <g key={`${tip[0]}-${tip[1]}`}>
          <polygon points={facet(before, tip)} fill="#FFFFFF" fillOpacity="0.28" />
          <polygon points={facet(after, tip)} fill="#000000" fillOpacity="0.14" />
        </g>
      ))}
    </svg>
  );
}
