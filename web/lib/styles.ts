/** Styles of a button without a background. */
export const TEXT_BUTTON =
  "border-b border-foreground/25 text-base outline-none hover:border-brand-text app-dark:hover:border-foreground focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30";

/** Styles of a message at the bottom of the window. */
export const NOTICE =
  "ui-notice fixed bottom-[calc(var(--bottom-bar,0px)+1rem)] left-1/2 z-40 -translate-x-1/2";

/** Styles of the name of a key next to an action. It is hidden on touch screens and on narrow screens of the website. */
export const HINT = "ui-key phone:hidden pointer-coarse:hidden";

/** Larger touch area of a small link on touch screens. */
export const TOUCH_AREA =
  "relative before:absolute before:-inset-x-3.5 before:-inset-y-3 not-pointer-coarse:before:hidden";

/** Styles of the menu of the account. It opens above the side panel, or under the header of a narrow screen. */
export const MENU =
  "ui-menu fixed inset-auto max-h-[calc(100dvh-env(safe-area-inset-top)-6.25rem)] w-60 overflow-y-auto overscroll-contain bottom-21 left-[calc(env(safe-area-inset-left)+0.5rem)] phone:top-[calc(env(safe-area-inset-top)+3.25rem)] phone:right-[calc(env(safe-area-inset-right)+1rem)] phone:bottom-auto phone:left-auto";
