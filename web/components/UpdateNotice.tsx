"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/locales";
import {
  activate,
  saveOfflineLanguage,
  watchServiceWorker,
} from "@/lib/service-worker";
import { NOTICE, QUIET_BUTTON } from "@/lib/styles";

/** Properties of the message about a new version. */
interface UpdateNoticeProps {
  locale: Locale;
  text: string;
  action: string;
}

/** Runs the service worker and shows a button when its new version is ready. */
export function UpdateNotice({ locale, text, action }: UpdateNoticeProps) {
  const [worker, setWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => watchServiceWorker(setWorker), []);
  useEffect(() => {
    saveOfflineLanguage(locale).catch(() => {});
  }, [locale]);

  if (!worker) {
    return null;
  }
  return (
    <div role="status" className={NOTICE}>
      {text}
      <button
        type="button"
        onClick={() => activate(worker)}
        className={`font-semibold text-foreground ${QUIET_BUTTON}`}
      >
        {action}
      </button>
    </div>
  );
}
