/**
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/d
 */

/** Half of the size of a cross, in cells of a pattern. */
const ARM = 0.32;

/** Thickness of the thread, in cells of a pattern. */
export const THREAD = 0.29;

/** Returns the path of all crosses that a letter marks in a pattern. */
export function drawCrosses(rows: string[], mark: string): string {
  return rows
    .flatMap((row, y) =>
      [...row].map((cell, x) =>
        cell === mark
          ? `M${(x - ARM).toFixed(2)} ${(y - ARM).toFixed(2)}l.64 .64m0-.64l-.64 .64`
          : "",
      ),
    )
    .join("");
}
