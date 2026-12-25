/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/How_to/Use_data_attributes
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/checkVisibility
 */
import { openSidebar } from "@/lib/sidebar";

/** Selector of the search field. */
const SEARCH = "[data-search]";

/** Selector of the links of the bookmarks. */
const BOOKMARKS = "a[data-bookmark]";

/** Selector of the buttons of the sections. */
const SECTIONS = "button[data-section]";

/** Selector of the button of the open section. */
const CURRENT_SECTION = `${SECTIONS}[aria-current=true]`;

/** Selector of the items of an open menu. */
const MENU_ITEMS = ".ui-menu:popover-open :is(a, button)";

/** Selector of the button that returns a deleted item. */
const UNDO = "button[data-undo]";

/** Finds the visible elements that match a selector. */
function findVisible(selector: string): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>(selector)].filter(
    (element) => element.checkVisibility(),
  );
}

/** Moves the focus to the first visible element that matches a selector. */
function focusFirst(selector: string): boolean {
  const [element] = findVisible(selector);
  element?.focus();
  return element !== undefined;
}

/** Makes the side panel wide, moves the focus to the search field and selects its text. */
export function focusSearch(): void {
  openSidebar();
  const [field] = findVisible(SEARCH);
  field?.focus();
  if (field instanceof HTMLInputElement) {
    field.select();
  }
}

/** Moves the focus to the first bookmark. */
export function focusBookmarks(): boolean {
  return focusFirst(BOOKMARKS);
}

/** Moves the focus to a bookmark. */
export function focusBookmark(id: string): void {
  focusFirst(`${BOOKMARKS}[data-bookmark="${CSS.escape(id)}"]`);
}

/** Moves the focus to the open section, or to the first one during a search. */
export function focusSections(): boolean {
  return focusFirst(CURRENT_SECTION) || focusFirst(SECTIONS);
}

/** Moves the focus to the button of a section. */
export function focusSection(section: string): void {
  focusFirst(`${SECTIONS}[data-section="${CSS.escape(section)}"]`);
}

/** Returns the identifier of the bookmark whose row has the focus. */
export function focusedBookmark(): string | undefined {
  return document.activeElement
    ?.closest("li")
    ?.querySelector<HTMLElement>(`:scope > div > ${BOOKMARKS}`)?.dataset
    .bookmark;
}

/** Returns the section whose button has the focus. */
export function focusedSection(): string | undefined {
  return document.activeElement?.closest<HTMLElement>(SECTIONS)?.dataset
    .section;
}

/** Tells whether a menu is open. */
export function isMenuOpen(): boolean {
  return findVisible(MENU_ITEMS).length > 0;
}

/**
 * Returns the position of the next or the previous item of a menu.
 *
 * - starts from the nearest edge if no item has the focus
 * - continues from the other edge after the last item in the direction
 */
export function stepInMenu(index: number, step: 1 | -1, count: number): number {
  if (index === -1) {
    return step === 1 ? 0 : count - 1;
  }
  return (index + step + count) % count;
}

/**
 * Moves the focus to the next or the previous item of the list that has it.
 *
 * - moves through an open menu if there is one
 * - otherwise selects the sections if one of them has the focus, and the bookmarks if not
 * - moves from the first bookmark up to the search field
 * - starts from the first bookmark if no item has the focus
 */
export function moveFocus(step: 1 | -1): void {
  const menu = findVisible(MENU_ITEMS);
  if (menu.length > 0) {
    const current = menu.findIndex((item) => item === document.activeElement);
    menu[stepInMenu(current, step, menu.length)].focus();
    return;
  }
  const bookmark = focusedBookmark();
  const section = focusedSection();
  const items = findVisible(section ? SECTIONS : BOOKMARKS);
  const index = items.findIndex(({ dataset }) =>
    section ? dataset.section === section : dataset.bookmark === bookmark,
  );
  if (index === 0 && step === -1 && bookmark) {
    focusSearch();
  } else {
    items[index === -1 ? 0 : index + step]?.focus();
  }
}

/** Moves the focus to the first or the last item of the open menu or of the list that has it. */
export function moveFocusToEdge(edge: "first" | "last"): void {
  const list = focusedSection() ? SECTIONS : BOOKMARKS;
  const items = findVisible(isMenuOpen() ? MENU_ITEMS : list);
  items.at(edge === "first" ? 0 : -1)?.focus();
}

/**
 * Finds the bookmark that gets the focus after a bookmark is deleted.
 *
 * - returns a function that moves the focus to the next or the previous bookmark
 * - the function moves the focus to the button that returns the bookmark if there are no other bookmarks
 */
export function focusAfterRemoval(id: string): () => void {
  const items = findVisible(BOOKMARKS);
  const index = items.findIndex(({ dataset }) => dataset.bookmark === id);
  const neighbor = items[index + 1] ?? items[index - 1];
  return () => {
    if (neighbor) {
      neighbor.focus();
    } else {
      focusFirst(UNDO);
    }
  };
}
