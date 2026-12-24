/** Styles of the main button. */
export const PRIMARY_BUTTON =
  "inline-flex items-center rounded-control bg-foreground px-4 py-2 text-base font-semibold text-background outline-none hover:bg-foreground/80 focus-visible:ring-3 focus-visible:ring-foreground/30 disabled:cursor-default disabled:opacity-50";

/** Styles of the main button of the landing page and of the "not found" page. */
export const BRAND_BUTTON =
  "inline-flex items-center rounded-control bg-brand px-4 py-2 text-base font-semibold text-brand-on outline-none hover:bg-brand-hover focus-visible:ring-3 focus-visible:ring-foreground/30";

/** Styles of a button without a background. */
export const TEXT_BUTTON =
  "border-b border-foreground/25 text-base outline-none hover:border-brand-text focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30";

/** Styles of the main button in the bookmark manager. */
export const ACTION_BUTTON =
  "inline-flex h-control shrink-0 items-center gap-1.5 rounded-control bg-foreground px-3.5 font-semibold text-background outline-none hover:bg-foreground/80 focus-visible:ring-3 focus-visible:ring-foreground/30 disabled:cursor-default disabled:opacity-50 pointer-coarse:h-touch";

/** Styles of a secondary button in the bookmark manager. */
export const QUIET_BUTTON =
  "inline-flex h-control shrink-0 items-center gap-2 rounded-control px-2.5 text-muted outline-none hover:bg-hover hover:text-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 focus-visible:ring-inset pointer-coarse:h-touch";

/** Styles of an input field in the bookmark manager. */
export const FIELD =
  "h-control w-full rounded-control border border-field bg-surface px-3 outline-none focus-visible:border-foreground pointer-coarse:h-touch pointer-coarse:text-base";

/** Styles of the name of a key. */
export const KEY =
  "rounded-md border border-line bg-surface px-1.5 py-0.5 font-sans text-xs font-medium whitespace-nowrap";

/** Styles of a message at the bottom of the window. */
export const NOTICE =
  "fixed bottom-[calc(var(--bottom-bar,0px)+1rem)] left-1/2 z-40 flex w-max max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2 rounded-panel border border-line bg-surface py-1.5 pr-1.5 pl-4 shadow-lg";

/** Styles of a menu item. */
export const MENU_ITEM =
  "flex min-h-8 w-full items-center rounded-control px-3 py-1.5 text-left outline-none hover:bg-hover focus-visible:bg-hover pointer-coarse:min-h-touch";

/** Styles of a window over the page. */
export const WINDOW =
  "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] rounded-panel bg-background p-5 text-sm text-foreground shadow-xl backdrop:bg-foreground/30 sm:p-6";

/** Styles of a secondary button with a border. */
export const BORDERED_BUTTON =
  "inline-flex h-control shrink-0 items-center gap-2 rounded-control border border-line px-3.5 outline-none hover:bg-hover focus-visible:ring-3 focus-visible:ring-foreground/30 disabled:cursor-default disabled:opacity-50 pointer-coarse:h-touch";

/** Styles of the name of a key next to an action. It is hidden on touch screens and in narrow windows. */
export const HINT = `${KEY} max-md:hidden pointer-coarse:hidden`;
