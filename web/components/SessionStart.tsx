"use client";

import { useEffect } from "react";
import { startSession } from "@/lib/session-start";
import type { Session } from "@/lib/types";

/** Starts the work with the data of this device. */
export function SessionStart({ session }: { session: Session | null }) {
  useEffect(() => startSession(session), [session]);
  return null;
}
