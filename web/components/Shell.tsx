/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using
 */
import type { ReactNode } from "react";
import { SECTIONS_PANEL } from "@/lib/element-ids";

/** Properties of the shell. */
interface ShellProps {
  /** Row above the sections in the side panel. */
  heading: ReactNode;
  /** Name of the list of the sections. */
  sectionsLabel: string;
  sections: ReactNode;
  search: ReactNode;
  /** Text about the place of the data and the synchronization. */
  status: ReactNode;
  /** Button of the account under the sections. */
  account: ReactNode;
  /** Header of a narrow screen. */
  header: ReactNode;
  /** Row above the bookmarks. */
  toolbar: ReactNode;
  /** Bar at the bottom of a narrow screen. */
  bottomBar: ReactNode;
  children: ReactNode;
}

/**
 * Layout of the bookmark manager.
 *
 * - puts the search, the sections and the account in the side panel
 * - puts the toolbar and the bookmarks in the large panel
 * - replaces both panels with a bar at the bottom of a narrow screen and shows the sections over the page
 */
export function Shell({
  heading,
  sectionsLabel,
  sections,
  search,
  status,
  account,
  header,
  toolbar,
  bottomBar,
  children,
}: ShellProps) {
  return (
    <div className="flex min-h-dvh pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] text-sm md:h-dvh desktop:h-dvh">
      <aside className="hidden w-sidebar shrink-0 flex-col gap-1 px-2 pb-2 md:flex">
        {heading}
        <div className="flex shrink-0">{search}</div>
        <nav
          aria-label={sectionsLabel}
          className="-mx-2 flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-2 pb-4"
        >
          {sections}
        </nav>
        <p className="truncate px-2 pt-1 text-xs">{status}</p>
        {account}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col border-line md:my-2 md:mr-2 md:overflow-hidden md:rounded-panel md:border md:bg-panel">
        {header}
        {toolbar}
        <main className="flex w-full flex-1 flex-col px-1 pt-2 pb-[calc(var(--bottom-bar,0px)+1rem)] desktop:min-h-0 desktop:scroll-pb-(--bottom-bar,0px) desktop:overflow-y-auto md:min-h-0 md:overflow-y-auto">
          {children}
        </main>
      </div>
      {bottomBar}
      <nav
        id={SECTIONS_PANEL}
        popover="auto"
        aria-label={sectionsLabel}
        className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-3/4 w-full max-w-none overflow-y-auto overscroll-contain rounded-t-panel border-t border-line bg-window p-3 pb-[calc(env(safe-area-inset-bottom)+1rem)] text-sm text-foreground shadow-xl backdrop:bg-shade"
      >
        {sections}
      </nav>
    </div>
  );
}
