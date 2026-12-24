/**
 * @see https://v2.tauri.app/learn/window-customization/#manual-implementation-of-data-tauri-drag-region
 */
import type { ReactNode } from "react";
import { AddButton } from "@/components/AddButton";
import { Icon } from "@/components/Icon";
import { SectionHeading } from "@/components/SectionHeading";
import type { ManagerMessages } from "@/lib/manager-messages";
import type { Contents, Section } from "@/lib/types";

/** Properties of the toolbar. */
interface ToolbarProps {
  initial: Contents | null;
  initialSection: Section;
  texts: Pick<
    ManagerMessages,
    "add" | "all" | "edit" | "found" | "noFolder" | "remove"
  >;
  /** Links before the main button. */
  children?: ReactNode;
}

/** Row above the bookmarks with the name of the open section and the main button. It moves the window of the Mac app. */
export function Toolbar({ texts, children, ...data }: ToolbarProps) {
  return (
    <div
      data-tauri-drag-region
      className="flex h-11 shrink-0 items-center gap-3 border-line px-4 md:h-bar md:border-b"
    >
      <SectionHeading {...data} texts={texts} />
      <div className="ml-auto flex shrink-0 items-center gap-4 max-md:hidden">
        {children}
        <AddButton {...data} className="">
          <Icon name="add" />
          {texts.add}
        </AddButton>
      </div>
    </div>
  );
}
