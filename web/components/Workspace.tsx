/**
 * @see https://nextjs.org/docs/app/getting-started/server-and-client-components#interleaving-server-and-client-components
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using
 */
import { AccountMenu } from "@/components/AccountMenu";
import { AccountGate } from "@/components/AccountGate";
import { AccountName } from "@/components/AccountName";
import { ActionButton } from "@/components/ActionButton";
import { AddButton } from "@/components/AddButton";
import { BookmarkList } from "@/components/BookmarkList";
import { BottomBar } from "@/components/BottomBar";
import { Brand } from "@/components/Brand";
import { EmptyState } from "@/components/EmptyState";
import { Forms } from "@/components/Forms";
import { Icon } from "@/components/Icon";
import { InstallSteps } from "@/components/InstallSteps";
import { Keyboard } from "@/components/Keyboard";
import { Keys } from "@/components/Keys";
import { LocalNote } from "@/components/LocalNote";
import { Question } from "@/components/Question";
import { SearchField } from "@/components/SearchField";
import { SectionHeading } from "@/components/SectionHeading";
import { Sections } from "@/components/Sections";
import { SessionStart } from "@/components/SessionStart";
import { SettingsDialog } from "@/components/SettingsDialog";
import { ShortcutsDialog } from "@/components/ShortcutsDialog";
import { SyncState } from "@/components/SyncState";
import { UndoNotice } from "@/components/UndoNotice";
import { UpdateNotice } from "@/components/UpdateNotice";
import { Waves } from "@/components/Waves";
import { DOWNLOAD_URL } from "@/lib/download";
import {
  ACCOUNT_MENU,
  DELETE_QUESTION,
  INSTALL_STEPS,
  SECTIONS_PANEL,
  UNSENT_QUESTION,
} from "@/lib/element-ids";
import { APP_PATH, type Locale, SIGN_IN_PATH } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { shortcutRows } from "@/lib/shortcut-rows";
import { HINT, TEXT_BUTTON } from "@/lib/styles";
import type { Section, Session } from "@/lib/types";

/** Properties of the bookmark manager. */
interface WorkspaceProps {
  locale: Locale;
  /** Data of the signed-in visitor. It is null without a session and without a connection. */
  session: Session | null;
  section: Section;
}

/** Bookmark manager. The parts that change in the browser are separate client components. */
export function Workspace({ locale, session, section }: WorkspaceProps) {
  const { manager: texts, device, download, signIn } = messages[locale];
  const isSignedIn = session !== null;
  const data = {
    initial: session?.contents ?? null,
    initialSection: section,
  };

  const account = (
    <div className="flex shrink-0 items-center gap-3">
      <a
        href={DOWNLOAD_URL}
        className={`text-sm! whitespace-nowrap max-md:hidden ${TEXT_BUTTON}`}
      >
        {download}
      </a>
      <AccountGate isSignedIn={isSignedIn} audience="guest">
        <a href={SIGN_IN_PATH} className={`text-sm! ${TEXT_BUTTON}`}>
          {signIn}
        </a>
      </AccountGate>
      <button
        type="button"
        popoverTarget={ACCOUNT_MENU}
        className="ui-button ui-button-quiet -mr-1 max-w-56 min-w-control px-1 pointer-coarse:min-w-touch"
      >
        <AccountName initial={session?.user ?? null} label={device.menu} />
      </button>
    </div>
  );

  const sections = (
    <Sections
      {...data}
      texts={{
        all: texts.all,
        noFolder: texts.noFolder,
        folders: texts.folders,
        newFolder: texts.newFolder,
        subfolder: texts.subfolder,
      }}
    />
  );

  const addButton = (
    <ActionButton action="addBookmark" className="ui-button ui-button-primary">
      <Icon name="add" />
      {texts.add}
      <Keys className={HINT}>N</Keys>
    </ActionButton>
  );

  return (
    <div className="flex min-h-dvh pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] text-sm">
      <aside className="sticky top-0 hidden h-dvh w-sidebar shrink-0 flex-col border-r border-line bg-hover/40 md:flex">
        <div className="flex h-bar shrink-0 items-center px-4">
          <Brand locale={locale} href={APP_PATH} />
        </div>
        <nav
          aria-label={texts.folders}
          className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-1 pt-1 pb-4"
        >
          {sections}
        </nav>
        <div className="flex flex-col border-t border-line px-1 py-2">
          <ActionButton
            action="openShortcuts"
            aria-keyshortcuts="?"
            className="ui-button ui-button-quiet justify-start"
          >
            <Icon name="keyboard" />
            {texts.shortcuts}
            <Keys className={`ml-auto ${HINT}`}>?</Keys>
          </ActionButton>
          <ActionButton
            action="openSettings"
            className="ui-button ui-button-quiet justify-start"
          >
            <Icon name="settings" />
            {texts.settings}
          </ActionButton>
          <p className="truncate px-3 pt-1.5 pb-1 text-xs">
            <SyncState isSignedIn={isSignedIn} texts={device.state} />
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-line bg-background pt-[env(safe-area-inset-top)]">
          <div className="flex items-center justify-between px-4 pt-2 md:hidden">
            <Brand locale={locale} href={APP_PATH} />
            {account}
          </div>
          <div className="flex h-bar items-center gap-2 px-4">
            <div className="relative min-w-0 flex-1 md:max-w-xl">
              <Icon
                name="search"
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
              />
              <SearchField label={texts.search} />
              <Keys
                className={`pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 text-muted peer-placeholder-shown:lg:block peer-focus:hidden! ${HINT}`}
              >
                /
              </Keys>
            </div>
            <AddButton {...data} className="max-md:hidden">
              <Icon name="add" />
              {texts.add}
            </AddButton>
            <div className="ml-auto max-md:hidden">{account}</div>
          </div>
        </header>
        <main className="flex w-full flex-1 flex-col px-1 pt-3 pb-[calc(var(--bottom-bar,0px)+1rem)]">
          <SectionHeading
            {...data}
            texts={{
              all: texts.all,
              noFolder: texts.noFolder,
              edit: texts.edit,
              remove: texts.remove,
            }}
          />
          <BookmarkList
            {...data}
            locale={locale}
            texts={{
              edit: texts.edit,
              remove: texts.remove,
              more: texts.more,
              exists: texts.exists,
              failed: texts.failed,
              invalidUrl: texts.invalidUrl,
            }}
            empty={{
              library: (
                <EmptyState
                  picture={<Waves className="size-20 text-brand-text" />}
                  text={texts.emptyHint}
                >
                  {addButton}
                </EmptyState>
              ),
              folder: (
                <EmptyState
                  picture={<Icon name="folder" className="size-5" />}
                  text={texts.emptyFolder}
                >
                  {addButton}
                </EmptyState>
              ),
              search: (
                <EmptyState
                  picture={<Icon name="search" className="size-5" />}
                  text={texts.notFound}
                >
                  <ActionButton
                    action="clearSearch"
                    className="ui-button ui-button-quiet"
                  >
                    {texts.clearSearch}
                  </ActionButton>
                </EmptyState>
              ),
            }}
            note={
              <LocalNote>
                {device.localNote}{" "}
                <a href={SIGN_IN_PATH} className={`text-sm! ${TEXT_BUTTON}`}>
                  {signIn}
                </a>
              </LocalNote>
            }
          />
        </main>
      </div>

      <BottomBar
        {...data}
        texts={{
          bookmarks: device.bookmarks,
          folders: texts.folders,
          add: texts.add,
        }}
      />
      <nav
        id={SECTIONS_PANEL}
        popover="auto"
        aria-label={texts.folders}
        className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-3/4 w-full max-w-none overflow-y-auto overscroll-contain rounded-t-panel border-t border-line bg-window p-3 pb-[calc(env(safe-area-inset-bottom)+1rem)] text-sm text-foreground shadow-xl backdrop:bg-shade"
      >
        {sections}
      </nav>
      <AccountMenu locale={locale} isSignedIn={isSignedIn} />

      <SettingsDialog locale={locale} isSignedIn={isSignedIn} />
      <ShortcutsDialog
        title={texts.shortcuts}
        done={texts.keys.done}
        rows={shortcutRows(texts, { add: ["N", "⌃⌥N"] })}
      />
      <InstallSteps
        id={INSTALL_STEPS.phone}
        title={device.install}
        steps={device.installPhone}
        texts={texts}
      />
      <InstallSteps
        id={INSTALL_STEPS.mac}
        title={device.install}
        steps={[device.installMac]}
        texts={texts}
      />
      <Question
        id={DELETE_QUESTION}
        title={device.deleteTitle}
        text={device.deleteText}
        action={texts.remove}
        cancel={texts.cancel}
      />
      <Question
        id={UNSENT_QUESTION}
        title={device.unsentTitle}
        text={device.unsentText}
        action={texts.signOut}
        cancel={texts.cancel}
      />
      <Forms
        initial={data.initial}
        texts={{
          addBookmark: texts.addBookmark,
          address: texts.address,
          cancel: texts.cancel,
          edit: texts.edit,
          exists: texts.exists,
          failed: texts.failed,
          folder: texts.folder,
          invalidUrl: texts.invalidUrl,
          name: texts.name,
          newFolder: texts.newFolder,
          noFolder: texts.noFolder,
          parent: texts.parent,
          save: texts.save,
          topLevel: texts.topLevel,
        }}
      />
      <UpdateNotice
        locale={locale}
        text={device.updateReady}
        action={device.update}
      />
      <UndoNotice text={texts.deleted}>
        {texts.undo}
        <Keys className={HINT}>⌘Z</Keys>
      </UndoNotice>
      <Keyboard />
      <SessionStart session={session} />
    </div>
  );
}
