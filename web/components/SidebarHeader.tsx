"use client";

import { ActionButton } from "@/components/ActionButton";
import { Icon } from "@/components/Icon";
import { SIDEBAR_BUTTON } from "@/lib/element-ids";
import type { ManagerMessages } from "@/lib/manager-messages";
import { isSidebarCompact } from "@/lib/sidebar";
import { useStore } from "@/lib/store";
import { useKeyNames } from "@/lib/use-key-names";

/** Styles of a button of the row. */
const BUTTON = "ui-button ui-button-quiet ui-button-icon";

/** Properties of the row. */
interface SidebarHeaderProps {
  texts: Pick<
    ManagerMessages,
    "addBookmark" | "bookmarks" | "compactPanel" | "keys" | "widePanel"
  >;
  /** Shortcut of a new bookmark. */
  addKeys: string;
}

/**
 * First row of the side panel.
 *
 * - makes the panel narrow or wide
 * - shows the name of the list and the button of a new bookmark
 * - shows the button of the search under the row in the narrow panel
 */
export function SidebarHeader({ texts, addKeys }: SidebarHeaderProps) {
  const isCompact = useStore(isSidebarCompact);
  const label = isCompact ? texts.widePanel : texts.compactPanel;
  const toggleKeys = useKeyNames("⌘B");
  const createKeys = useKeyNames(addKeys);
  return (
    <>
      <div className="flex shrink-0 items-center gap-2 px-1 compact:gap-0 compact:pointer-coarse:flex-col">
        <ActionButton
          action="toggleSidebar"
          id={SIDEBAR_BUTTON}
          aria-label={label}
          aria-expanded={!isCompact}
          title={`${label} ${toggleKeys}`}
          className={BUTTON}
        >
          <Icon name="panel" />
        </ActionButton>
        <h2 className="mr-auto truncate text-sm font-medium tracking-normal compact:hidden">
          {texts.bookmarks}
        </h2>
        <ActionButton
          action="addBookmark"
          aria-label={texts.addBookmark}
          title={`${texts.addBookmark} ${createKeys}`}
          className={BUTTON}
        >
          <Icon name="add" />
        </ActionButton>
      </div>
      <ActionButton
        action="search"
        aria-label={texts.keys.search}
        title={`${texts.keys.search} /`}
        className={`${BUTTON} mx-auto not-compact:hidden`}
      >
        <Icon name="search" />
      </ActionButton>
    </>
  );
}
