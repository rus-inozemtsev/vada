/**
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/env
 */
import { ActionButton } from "@/components/ActionButton";
import { AddButton } from "@/components/AddButton";
import { Icon } from "@/components/Icon";
import { SECTIONS_PANEL } from "@/lib/element-ids";
import type { Contents, Section } from "@/lib/types";

/** Styles of an item of the bar. */
const ITEM =
  "flex h-touch min-w-20 flex-col items-center justify-center gap-0.5 rounded-control px-2 text-xs outline-none focus-visible:ring-3 focus-visible:ring-foreground/30 focus-visible:ring-inset";

/** Properties of the bar. */
interface BottomBarProps {
  initial: Contents | null;
  initialSection: Section;
  texts: { bookmarks: string; folders: string; add: string };
}

/** Bar with the main actions at the bottom of a narrow screen. It is hidden while the user types on a touch screen. */
export function BottomBar({ initial, initialSection, texts }: BottomBarProps) {
  return (
    <div
      data-bottom-bar
      className="fixed inset-x-0 bottom-0 z-20 hidden h-(--bottom-bar) items-center gap-1 border-t border-line bg-background pr-[max(1rem,env(safe-area-inset-right))] pb-[env(safe-area-inset-bottom)] pl-[max(0.5rem,env(safe-area-inset-left))] phone:flex pointer-coarse:group-has-[input:focus]:hidden"
    >
      <ActionButton action="openAll" className={ITEM}>
        <Icon name="bookmark" />
        {texts.bookmarks}
      </ActionButton>
      <button
        type="button"
        tabIndex={0}
        popoverTarget={SECTIONS_PANEL}
        className={ITEM}
      >
        <Icon name="folder" />
        {texts.folders}
      </button>
      <AddButton
        initial={initial}
        initialSection={initialSection}
        className="ml-auto"
      >
        <Icon name="add" />
        {texts.add}
      </AddButton>
    </div>
  );
}
