"use client";

import { DELETE_QUESTION } from "@/lib/element-ids";
import { runChange } from "@/lib/actions";
import { ask } from "@/lib/ask";
import { changeLibrary, library } from "@/lib/library";
import { openSection } from "@/lib/section";
import { useStore } from "@/lib/store";
import { QUIET_BUTTON } from "@/lib/styles";

/** Button that erases the bookmarks of this browser after a question. It is hidden if they belong to an account. */
export function DeleteDataButton({ label }: { label: string }) {
  if (useStore(library)?.user) {
    return null;
  }
  const erase = async () => {
    if (await ask(DELETE_QUESTION)) {
      await changeLibrary(() => null);
      openSection("all");
    }
  };
  return (
    <button
      type="button"
      onClick={() => void runChange(erase)}
      className={`text-danger! ${QUIET_BUTTON}`}
    >
      {label}
    </button>
  );
}
