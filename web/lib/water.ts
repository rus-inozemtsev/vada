/**
 * Cross-stitch pattern of the water under the first screen. It repeats along the x axis.
 *
 * Every character is a cell: a dot is empty, a letter is a cross.
 *
 * @see https://tailwindcss.com/docs/stroke
 */
export const WATER_ROWS = [
  "d...",
  ".d.d",
  "..d.",
  "b...",
  ".b.b",
  "..b.",
  "d...",
  ".d.d",
  "..d.",
];

/** Classes of the colors by the letters of the pattern. */
export const WATER_COLORS = {
  d: "stroke-brand",
  b: "stroke-brand-text",
};
