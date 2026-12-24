/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using
 */
import { ACCOUNT_MENU } from "@/lib/element-ids";
import { AccountGate } from "@/components/AccountGate";
import { ActionButton } from "@/components/ActionButton";
import { InstallButton } from "@/components/InstallButton";
import { LanguageButtons } from "@/components/LanguageButtons";
import { SignOutButton } from "@/components/SignOutButton";
import { docsUrl } from "@/lib/docs";
import { DOWNLOAD_URL } from "@/lib/download";
import { ACCOUNT_PATH, type Locale, localePath } from "@/lib/locales";
import { messages } from "@/lib/messages";

/** Properties of the menu. */
interface AccountMenuProps {
  locale: Locale;
  isSignedIn: boolean;
}

/** Menu with the account, the settings, the installation, the documentation and the languages. */
export function AccountMenu({ locale, isSignedIn }: AccountMenuProps) {
  const { docs, download, languages, manager, device } = messages[locale];
  return (
    <div
      id={ACCOUNT_MENU}
      popover="auto"
      className="ui-menu fixed inset-auto top-[calc(env(safe-area-inset-top)+3.25rem)] right-[calc(env(safe-area-inset-right)+1rem)] w-max min-w-52"
    >
      <AccountGate isSignedIn={isSignedIn} audience="user">
        <a href={ACCOUNT_PATH} className="ui-menu-item">
          {manager.account}
        </a>
      </AccountGate>
      <ActionButton action="openSettings" className="ui-menu-item">
        {manager.settings}
      </ActionButton>
      <a href={DOWNLOAD_URL} className="ui-menu-item max-md:hidden">
        {download}
      </a>
      <InstallButton label={device.install} />
      <a href={docsUrl(locale)} className="ui-menu-item">
        {docs}
      </a>
      <a href={localePath(locale)} className="ui-menu-item">
        {manager.about}
      </a>
      <AccountGate isSignedIn={isSignedIn} audience="user">
        <SignOutButton
          label={manager.signOut}
          error={manager.failed}
          page={localePath(locale)}
          className="ui-menu-item"
        />
      </AccountGate>
      <div className="mt-1.5 border-t border-line px-3 pt-2.5 pb-1.5">
        <LanguageButtons current={locale} label={languages} />
      </div>
    </div>
  );
}
