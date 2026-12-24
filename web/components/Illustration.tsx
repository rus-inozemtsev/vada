/**
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/path
 */
import { drawCrosses, THREAD } from "@/lib/crosses";
import {
  GRID,
  ILLUSTRATIONS,
  type IllustrationName,
} from "@/lib/illustrations";

/** Letters of the patterns with the classes of their colors. */
const COLORS = [
  { mark: "o", className: "stroke-brand-outline" },
  { mark: "X", className: "stroke-brand-picture" },
];

/** Properties of the picture. */
interface IllustrationProps {
  name: IllustrationName;
  className: string;
}

/** Decorative picture made of cross-stitches. */
export function Illustration({ name, className }: IllustrationProps) {
  return (
    <svg
      viewBox={`-0.5 -0.5 ${GRID} ${GRID}`}
      className={`fill-none ${className}`}
      strokeWidth={THREAD}
      strokeLinecap="round"
      aria-hidden
    >
      {COLORS.map(({ mark, className }) => (
        <path
          key={mark}
          d={drawCrosses(ILLUSTRATIONS[name], mark)}
          className={className}
        />
      ))}
    </svg>
  );
}
