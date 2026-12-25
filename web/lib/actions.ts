/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal
 */
import { ChangeError } from "@/lib/changes";
import { focusSearch } from "@/lib/focus";
import { openSection } from "@/lib/section";
import { openSidebar, toggleSidebar } from "@/lib/sidebar";
import { changeError, openForm, searchText } from "@/lib/state";

/** Actions of the buttons that have no state of their own. */
const ACTIONS = {
  addBookmark: () => openForm.set({ kind: "bookmark" }),
  addFolder: () => openForm.set({ kind: "folder" }),
  clearSearch: () => {
    searchText.set("");
    focusSearch();
  },
  openAll: () => openSection("all"),
  openSettings: () => openDialog("settings"),
  openShortcuts: () => openDialog("shortcuts"),
  search: () => {
    openSidebar();
    focusSearch();
  },
  toggleSidebar,
} as const;

/** Name of an action. */
export type Action = keyof typeof ACTIONS;

/** Opens a window that the page already has. */
function openDialog(id: string): void {
  const dialog = document.getElementById(id);
  if (dialog instanceof HTMLDialogElement && !dialog.open) {
    dialog.showModal();
  }
}

/** Runs an action by its name. */
export function runAction(action: Action): void {
  ACTIONS[action]();
}

/** Runs a change outside a form and keeps the code of its error. */
export async function runChange(change: () => Promise<void>): Promise<void> {
  changeError.set(null);
  try {
    await change();
  } catch (error) {
    changeError.set(error instanceof ChangeError ? error.code : "failed");
  }
}
