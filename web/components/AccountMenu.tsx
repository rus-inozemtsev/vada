/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using
 */
import { ACCOUNT_MENU } from "@/lib/element-ids";
import { AccountGate } from "@/components/AccountGate";
import { ActionButton } from "@/components/ActionButton";
import { Keys } from "@/components/Keys";
import { InstallButton } from "@/components/InstallButton";
import { LanguageButtons } from "@/components/LanguageButtons";
import { SignOutButton } from "@/components/SignOutButton";
import { docsUrl } from "@/lib/docs";
import { DOWNLOAD_URL } from "@/lib/download";
import {
  ACCOUNT_PATH,
  type Locale,
  localePath,
  SIGN_IN_PATH,
} from "@/lib/locales";
import { messages } from "@/lib/messages";
import { HINT, MENU } from "@/lib/styles";

/** Properties of the menu. */
interface AccountMenuProps {
  locale: Locale;
  isSignedIn: boolean;
}

/** Menu with the account, the settings, the keys, the installation, the documentation and the languages. */
export function AccountMenu({ locale, isSignedIn }: AccountMenuProps) {
  const { docs, download, languages, manager, device, signIn } =
    messages[locale];
  return (
    <div id={ACCOUNT_MENU} popover="auto" className={MENU}>
      <AccountGate isSignedIn={isSignedIn} audience="user">
        <a href={ACCOUNT_PATH} className="ui-menu-item">
          {manager.account}
        </a>
      </AccountGate>
      <AccountGate isSignedIn={isSignedIn} audience="guest">
        <a href={SIGN_IN_PATH} className="ui-menu-item">
          {signIn}
        </a>
      </AccountGate>
      <ActionButton action="openSettings" className="ui-menu-item">
        {manager.settings}
      </ActionButton>
      <ActionButton action="openShortcuts" className="ui-menu-item">
        <span className="mr-auto">{manager.shortcuts}</span>
        <Keys className={HINT}>?</Keys>
      </ActionButton>
      <a href={DOWNLOAD_URL} className="ui-menu-item not-phone:hidden">
        {download}
      </a>
      <InstallButton label={device.install} />
      <a href={docsUrl(locale)} className="ui-menu-item">
        {docs}
      </a>
      <a href={localePath(locale)} className="ui-menu-item">
        {manager.about}
      </a>
      <div className="my-1.5 border-t border-line px-3 pt-2.5 pb-1">
        <LanguageButtons current={locale} label={languages} />
      </div>
      <AccountGate isSignedIn={isSignedIn} audience="user">
        <SignOutButton
          label={manager.signOut}
          error={manager.failed}
          page={localePath(locale)}
          className="ui-menu-item"
        />
      </AccountGate>
    </div>
  );
}
