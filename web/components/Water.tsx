/**
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/pattern
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/preserveAspectRatio
 */
import { drawCrosses, THREAD } from "@/lib/crosses";
import { WATER_COLORS, WATER_ROWS } from "@/lib/water";

/** Identifier of the pattern in the document. */
const PATTERN_ID = "water";

/** Number of repetitions on each side of the middle one. */
const REPETITIONS = 60;

/** Number of cells in a row of the pattern. */
const WIDTH = WATER_ROWS[0].length;

/** Number of rows of the pattern. */
const HEIGHT = WATER_ROWS.length;

/**
 * Embroidered water over the whole width of the page.
 *
 * - scales one repetition of the pattern to the height of the element
 * - continues the pattern on both sides beyond the element
 * - appears from the bottom to the top
 */
export function Water() {
  return (
    <div aria-hidden className="animate-rise overflow-hidden">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="mx-auto block h-12 overflow-visible sm:h-18"
      >
        <pattern
          id={PATTERN_ID}
          width={WIDTH}
          height={HEIGHT}
          patternUnits="userSpaceOnUse"
          viewBox={`-0.5 -0.5 ${WIDTH} ${HEIGHT}`}
        >
          <g className="fill-none" strokeWidth={THREAD} strokeLinecap="round">
            {Object.entries(WATER_COLORS).map(([mark, className]) => (
              <path
                key={mark}
                d={drawCrosses(WATER_ROWS, mark)}
                className={className}
              />
            ))}
          </g>
        </pattern>
        <rect
          x={-REPETITIONS * WIDTH}
          width={(2 * REPETITIONS + 1) * WIDTH}
          height={HEIGHT}
          fill={`url(#${PATTERN_ID})`}
        />
      </svg>
    </div>
  );
}
