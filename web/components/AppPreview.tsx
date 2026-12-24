import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { KEY } from "@/lib/styles";

/** Position of the selected bookmark. */
const SELECTED = 1;

/** Keys that open the selected bookmark in the installed browsers. */
const BROWSER_KEYS = ["⌘1", "⌘2", "⌘3"];

/** Decorative fragment of the app: the search and several bookmarks. */
export function AppPreview({ locale }: { locale: Locale }) {
  const { manager, preview } = messages[locale];
  return (
    <div
      aria-hidden
      className="w-full max-w-100 rounded-panel border border-brand-line bg-surface p-2.5 text-sm select-none"
    >
      <div className="flex h-control items-center rounded-control border border-field px-3 text-muted">
        {manager.search}
      </div>
      <ul className="mt-2">
        {preview.map(({ title, details }, index) => (
          <li
            key={title}
            className={`flex items-center gap-3 rounded-control p-2 leading-5 ${index === SELECTED ? "bg-hover" : ""}`}
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-control border border-brand-line font-semibold uppercase">
              {title[0]}
            </span>
            <span className="min-w-0">
              <span className="block truncate font-semibold">{title}</span>
              <span className="block truncate text-xs text-muted">
                {details}
              </span>
            </span>
            {index === SELECTED && (
              <span className="ml-auto flex shrink-0 gap-1">
                {BROWSER_KEYS.map((key) => (
                  <kbd key={key} className={KEY}>
                    {key}
                  </kbd>
                ))}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
