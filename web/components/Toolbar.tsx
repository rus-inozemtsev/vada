/**
 * @see https://v2.tauri.app/learn/window-customization/#manual-implementation-of-data-tauri-drag-region
 */
import type { ReactNode } from "react";
import { SectionHeading } from "@/components/SectionHeading";
import type { ManagerMessages } from "@/lib/manager-messages";
import type { Contents, Section } from "@/lib/types";

/** Properties of the toolbar. */
interface ToolbarProps {
  initial: Contents | null;
  initialSection: Section;
  texts: Pick<
    ManagerMessages,
    "all" | "edit" | "found" | "noFolder" | "remove"
  >;
  /** Links at the end of the row. */
  children?: ReactNode;
}

/** Row above the bookmarks with the name of the open section. It moves the window of the Mac app. */
export function Toolbar({ texts, children, ...data }: ToolbarProps) {
  return (
    <div
      data-tauri-drag-region="deep"
      className="flex h-bar shrink-0 items-center gap-3 border-b border-line px-4 phone:h-11 phone:border-b-0"
    >
      <SectionHeading {...data} texts={texts} />
      <div className="ml-auto flex shrink-0 items-center phone:hidden">
        {children}
      </div>
    </div>
  );
}
