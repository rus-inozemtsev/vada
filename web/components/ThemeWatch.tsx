/**
 * @see https://react.dev/reference/react/useEffect
 */
"use client";

import { useEffect } from "react";
import { watchTheme } from "@/lib/appearance";

/** Keeps the colors of the page in line with the chosen theme. */
export function ThemeWatch() {
  useEffect(watchTheme, []);
  return null;
}
