"use client";

import type { ReactNode } from "react";
import { library } from "@/lib/library";
import { useStore } from "@/lib/store";

/** Message that the page shows while the data of this browser is not in an account. */
export function LocalNote({ children }: { children: ReactNode }) {
  return useStore(library)?.user === null ? (
    <p className="mt-6 px-3 text-muted">{children}</p>
  ) : null;
}
