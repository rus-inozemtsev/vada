/**
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/path
 */

/** Row of the cross in each column of a wave. */
const WAVE = [0, 1, 2, 1, 0, 1, 2, 1, 0];

/** Number of waves. */
const COUNT = 3;

/** Distance between the waves, in rows. */
const WAVE_STEP = 3;

/** Decorative ornament "Vada": waves of cross-stitches. */
export function Waves({ className }: { className: string }) {
  const crosses = Array.from({ length: COUNT }, (_, wave) =>
    WAVE.map((row, x) => ({ x, y: row + wave * WAVE_STEP })),
  ).flat();
  return (
    <svg
      viewBox={`-0.7 -0.7 ${WAVE.length + 0.4} ${COUNT * WAVE_STEP + 0.4}`}
      className={`fill-none stroke-current ${className}`}
      strokeWidth={0.29}
      strokeLinecap="round"
      aria-hidden
    >
      {crosses.map(({ x, y }) => (
        <path
          key={`${x} ${y}`}
          d={`M${x - 0.32} ${y - 0.32}l.64 .64m0-.64l-.64 .64`}
        />
      ))}
    </svg>
  );
}
