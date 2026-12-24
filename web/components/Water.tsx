/**
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/pattern
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/preserveAspectRatio
 */
import { drawCrosses, THREAD } from "@/lib/crosses";
import { WATER_COLORS, WATER_ROWS } from "@/lib/water";

/** Identifier of the pattern in the document. */
const PATTERN_ID = "water";

/** Number of rows in a wave. */
const WAVE_HEIGHT = 3;

/** First cell of each wave from the top one, counted from the middle of the page. */
const STARTS = [-8, -24, -240];

/** Last cell of the waves, counted from the middle of the page. */
const END = 240;

/** Number of cells in a row of the pattern. */
const WIDTH = WATER_ROWS[0].length;

/** Number of rows of the pattern. */
const HEIGHT = WATER_ROWS.length;

/**
 * Embroidered water with a stepped shore on the left.
 *
 * - scales the height of the pattern to the height of the element
 * - starts each wave at its own distance from the middle
 * - continues every wave beyond the right edge
 * - appears from the bottom to the top
 */
export function Water() {
  return (
    <div aria-hidden className="animate-rise overflow-hidden">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="mx-auto block h-18 overflow-visible sm:h-29"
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
        {STARTS.map((start, wave) => (
          <rect
            key={start}
            x={start}
            y={wave * WAVE_HEIGHT}
            width={END - start}
            height={WAVE_HEIGHT}
            fill={`url(#${PATTERN_ID})`}
          />
        ))}
      </svg>
    </div>
  );
}
