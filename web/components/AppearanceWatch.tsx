/**
 * @see https://react.dev/reference/react/useEffect
 */
"use client";

import { useEffect } from "react";
import { watchTheme } from "@/lib/appearance";
import { restoreSidebar } from "@/lib/sidebar";

/** Keeps the colors of the page and the form of the side panel in line with the choice of the user. */
export function AppearanceWatch() {
  useEffect(watchTheme, []);
  useEffect(restoreSidebar, []);
  return null;
}
