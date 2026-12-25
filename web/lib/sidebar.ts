/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/checkVisibility
 */
import { SIDEBAR_BUTTON } from "@/lib/element-ids";
import { SIDEBAR_KEY } from "@/lib/sidebar-script";
import { createStore } from "@/lib/store";

/** True if the side panel shows only its buttons. */
export const isSidebarCompact = createStore(false);

/** Applies a form of the side panel to the document. */
function applySidebar(isCompact: boolean): void {
  if (isCompact) {
    document.documentElement.dataset.sidebar = "compact";
  } else {
    delete document.documentElement.dataset.sidebar;
  }
  isSidebarCompact.set(isCompact);
}

/** Applies the stored form of the side panel, or the wide one if the storage is not available. */
export function restoreSidebar(): void {
  try {
    applySidebar(localStorage.getItem(SIDEBAR_KEY) !== null);
  } catch {
    applySidebar(false);
  }
}

/** Applies a form of the side panel and saves it. */
function setSidebar(isCompact: boolean): void {
  applySidebar(isCompact);
  try {
    if (isCompact) {
      localStorage.setItem(SIDEBAR_KEY, "true");
    } else {
      localStorage.removeItem(SIDEBAR_KEY);
    }
  } catch (error) {
    console.error("Failed to save the form of the side panel:", error);
  }
}

/** Tells whether the page shows the side panel. */
function isSidebarShown(): boolean {
  return document.getElementById(SIDEBAR_BUTTON)?.checkVisibility() ?? false;
}

/**
 * Makes the side panel narrow or wide.
 *
 * - does nothing if the page does not show the panel
 * - switches the form and saves it
 * - moves the focus to the button of the panel if the focused element is hidden
 */
export function toggleSidebar(): void {
  if (!isSidebarShown()) {
    return;
  }
  setSidebar(!isSidebarCompact.get());
  if (document.activeElement?.checkVisibility() === false) {
    document.getElementById(SIDEBAR_BUTTON)?.focus();
  }
}

/** Makes the side panel wide if the page shows it. */
export function openSidebar(): void {
  if (isSidebarCompact.get() && isSidebarShown()) {
    setSidebar(false);
  }
}
