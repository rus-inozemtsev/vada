/**
 * @see https://nextjs.org/docs/app/getting-started/server-and-client-components#interleaving-server-and-client-components
 */
import { AccountMenu } from "@/components/AccountMenu";
import { ActionButton } from "@/components/ActionButton";
import { AppearanceWatch } from "@/components/AppearanceWatch";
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
import { Sections } from "@/components/Sections";
import { SessionButton } from "@/components/SessionButton";
import { SessionStart } from "@/components/SessionStart";
import { SettingsDialog } from "@/components/SettingsDialog";
import { Shell } from "@/components/Shell";
import { SidebarHeader } from "@/components/SidebarHeader";
import { ShortcutsDialog } from "@/components/ShortcutsDialog";
import { SyncState } from "@/components/SyncState";
import { Toolbar } from "@/components/Toolbar";
import { UndoNotice } from "@/components/UndoNotice";
import { UpdateNotice } from "@/components/UpdateNotice";
import { Waves } from "@/components/Waves";
import { DOWNLOAD_URL } from "@/lib/download";
import {
  DELETE_QUESTION,
  INSTALL_STEPS,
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

  const accountButton = (isCompact: boolean) => (
    <SessionButton
      initial={session?.user ?? null}
      label={texts.account}
      signedOut={texts.signedOut}
      isCompact={isCompact}
    />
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
    <>
      <Shell
        heading={
          <SidebarHeader
            texts={{
              addBookmark: texts.addBookmark,
              bookmarks: texts.bookmarks,
              compactPanel: texts.compactPanel,
              keys: texts.keys,
              widePanel: texts.widePanel,
            }}
            addKeys="N"
          />
        }
        sectionsLabel={texts.folders}
        sections={sections}
        account={accountButton(false)}
        search={<SearchField label={texts.keys.search} />}
        status={<SyncState isSignedIn={isSignedIn} texts={device.state} />}
        header={
          <header className="sticky top-0 z-10 border-b border-line bg-background px-4 pt-[calc(env(safe-area-inset-top)+0.5rem)] pb-2.5 not-phone:hidden">
            <div className="mb-2 flex items-center justify-between">
              <Brand locale={locale} href={APP_PATH} />
              {accountButton(true)}
            </div>
            <div className="flex">
              <SearchField label={texts.search} hasBorder />
            </div>
          </header>
        }
        toolbar={
          <Toolbar {...data} texts={texts}>
            <a
              href={DOWNLOAD_URL}
              className={`text-sm! whitespace-nowrap ${TEXT_BUTTON}`}
            >
              {download}
            </a>
          </Toolbar>
        }
        bottomBar={
          <BottomBar
            {...data}
            texts={{
              bookmarks: texts.bookmarks,
              folders: texts.folders,
              add: texts.add,
            }}
          />
        }
      >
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
                picture={
                  <Waves className="size-20 text-brand-text app-dark:text-brand-tile" />
                }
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
      </Shell>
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
      <AppearanceWatch />
    </>
  );
}
