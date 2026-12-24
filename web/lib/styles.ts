/** Styles of a button without a background. */
export const TEXT_BUTTON =
  "border-b border-foreground/25 text-base outline-none hover:border-brand-text focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30";

/** Styles of a message at the bottom of the window. */
export const NOTICE =
  "ui-notice fixed bottom-[calc(var(--bottom-bar,0px)+1rem)] left-1/2 z-40 -translate-x-1/2";

/** Styles of the name of a key next to an action. It is hidden on touch screens and in narrow windows. */
export const HINT = "ui-key max-md:hidden pointer-coarse:hidden";

/** Larger touch area of a small link on touch screens. */
export const TOUCH_AREA =
  "relative before:absolute before:-inset-x-3.5 before:-inset-y-3 not-pointer-coarse:before:hidden";
