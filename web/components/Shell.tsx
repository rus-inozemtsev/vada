/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using
 */
import type { ReactNode } from "react";
import { SECTIONS_PANEL } from "@/lib/element-ids";

/** Properties of the shell. */
interface ShellProps {
  /** Header of the window above the side panel. */
  windowHeader?: ReactNode;
  /** First row of the side panel. */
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
  header?: ReactNode;
  /** Row above the bookmarks. */
  toolbar: ReactNode;
  /** Bar at the bottom of a narrow screen. */
  bottomBar?: ReactNode;
  children: ReactNode;
}

/**
 * Layout of the bookmark manager.
 *
 * - puts the search, the sections and the account in the side panel, which has a wide and a narrow form
 * - puts the toolbar and the bookmarks in the work area
 * - replaces the side panel with a bar at the bottom of a narrow screen and shows the sections over the page
 */
export function Shell({
  windowHeader,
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
    <div className="flex h-dvh pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] text-sm phone:h-auto phone:min-h-dvh">
      <aside
        className={`flex w-sidebar shrink-0 flex-col gap-1 px-2 pb-3 compact:w-22 phone:hidden ${windowHeader ? "" : "pt-2"}`}
      >
        {windowHeader}
        {heading}
        <div className="flex shrink-0 compact:hidden">{search}</div>
        <div className="-mx-2 flex min-h-0 flex-1 flex-col">
          <nav
            aria-label={sectionsLabel}
            className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-2 pb-4 compact:hidden"
          >
            {sections}
          </nav>
        </div>
        <p className="truncate px-2 pt-1 text-xs compact:overflow-visible compact:not-has-[button]:sr-only">
          {status}
        </p>
        {account}
      </aside>
      <div className="my-2 mr-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-panel border border-line bg-panel phone:m-0 phone:overflow-visible phone:rounded-none phone:border-0 phone:bg-transparent">
        {header}
        {toolbar}
        <main className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto px-1 pt-2 pb-4 phone:overflow-visible phone:pb-[calc(var(--bottom-bar,0px)+1rem)]">
          {children}
        </main>
      </div>
      {bottomBar && (
        <>
          {bottomBar}
          <nav
            id={SECTIONS_PANEL}
            popover="auto"
            aria-label={sectionsLabel}
            className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-3/4 w-full max-w-none overflow-y-auto overscroll-contain rounded-t-panel border-t border-line bg-window p-3 pb-[calc(env(safe-area-inset-bottom)+1rem)] text-sm text-foreground shadow-xl backdrop:bg-shade"
          >
            {sections}
          </nav>
        </>
      )}
    </div>
  );
}
