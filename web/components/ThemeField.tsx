"use client";

import { setTheme, useTheme } from "@/lib/appearance";
import type { ManagerMessages } from "@/lib/manager-messages";
import { THEMES } from "@/lib/theme";

/** Setting of the color theme. */
export function ThemeField({ texts }: { texts: ManagerMessages["theme"] }) {
  const current = useTheme();
  return (
    <section>
      <h3>{texts.title}</h3>
      <div
        role="group"
        aria-label={texts.title}
        className="flex flex-wrap gap-1"
      >
        {THEMES.map((theme) => (
          <button
            key={theme}
            type="button"
            tabIndex={0}
            aria-pressed={theme === current}
            onClick={() => setTheme(theme)}
            className={`ui-button ui-button-quiet ${theme === current ? "ui-selected" : ""}`}
          >
            {texts[theme]}
          </button>
        ))}
      </div>
    </section>
  );
}
