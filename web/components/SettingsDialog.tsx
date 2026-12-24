import { AccountGate } from "@/components/AccountGate";
import { DeleteDataButton } from "@/components/DeleteDataButton";
import { SignOutButton } from "@/components/SignOutButton";
import { SyncButton } from "@/components/SyncButton";
import { SyncDetails } from "@/components/SyncDetails";
import { SyncState } from "@/components/SyncState";
import { ThemeField } from "@/components/ThemeField";
import { publicUrl } from "@/lib/env";
import { type Locale, localePath, SIGN_IN_PATH } from "@/lib/locales";
import { messages } from "@/lib/messages";

/** Properties of the settings. */
interface SettingsDialogProps {
  locale: Locale;
  isSignedIn: boolean;
}

/** Window with the state of the synchronization, the theme and the data of this browser. */
export function SettingsDialog({ locale, isSignedIn }: SettingsDialogProps) {
  const { manager: texts, device, signIn } = messages[locale];
  return (
    <dialog id="settings" aria-label={texts.settings} className="ui-dialog">
      <h2 className="ui-dialog-title">{texts.settings}</h2>
      <div className="ui-settings">
        <section>
          <div className="flex w-full items-baseline justify-between gap-3 text-right">
            <h3>{device.sync}</h3>
            <SyncState isSignedIn={isSignedIn} texts={device.state} />
          </div>
          <SyncDetails
            locale={locale}
            server={publicUrl().host}
            texts={{
              account: texts.account,
              failedReason: device.failedReason,
              last: device.last,
              never: device.never,
              offlineReason: device.offlineReason,
              server: device.server,
            }}
          />
          <div className="flex flex-wrap items-center gap-2">
            <AccountGate isSignedIn={isSignedIn} audience="guest">
              <a href={SIGN_IN_PATH} className="ui-button ui-button-primary">
                {signIn}
              </a>
            </AccountGate>
            <AccountGate isSignedIn={isSignedIn} audience="user">
              <SyncButton
                texts={{ retry: device.retry, syncNow: device.syncNow }}
              />
              <SignOutButton
                label={texts.signOut}
                error={texts.failed}
                page={localePath(locale)}
                className="ui-button ui-button-quiet"
              />
            </AccountGate>
          </div>
        </section>
        <ThemeField texts={texts.theme} />
      </div>
      <div className="ui-dialog-buttons justify-between">
        <form method="dialog">
          <button type="submit" className="ui-button ui-button-secondary">
            {texts.keys.done}
          </button>
        </form>
        {!isSignedIn && <DeleteDataButton label={device.deleteData} />}
      </div>
    </dialog>
  );
}
