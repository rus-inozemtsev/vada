import { AccountGate } from "@/components/AccountGate";
import { DeleteDataButton } from "@/components/DeleteDataButton";
import { SignOutButton } from "@/components/SignOutButton";
import { SyncDetails } from "@/components/SyncDetails";
import { SyncState } from "@/components/SyncState";
import { publicUrl } from "@/lib/env";
import { type Locale, localePath, SIGN_IN_PATH } from "@/lib/locales";
import { messages } from "@/lib/messages";
import {
  ACTION_BUTTON,
  BORDERED_BUTTON,
  QUIET_BUTTON,
  WINDOW,
} from "@/lib/styles";

/** Properties of the settings. */
interface SettingsDialogProps {
  locale: Locale;
  isSignedIn: boolean;
}

/** Window with the state of the synchronization and the data of this browser. */
export function SettingsDialog({ locale, isSignedIn }: SettingsDialogProps) {
  const { manager: texts, device, signIn } = messages[locale];
  return (
    <dialog
      id="settings"
      aria-label={texts.settings}
      className={`max-w-dialog ${WINDOW}`}
    >
      <h2 className="text-lg">{texts.settings}</h2>
      <section className="mt-5 flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-semibold">{device.sync}</h3>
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
            retry: device.retry,
            server: device.server,
            syncNow: device.syncNow,
          }}
        />
        <div className="flex flex-wrap items-center gap-2">
          <AccountGate isSignedIn={isSignedIn} audience="guest">
            <a href={SIGN_IN_PATH} className={ACTION_BUTTON}>
              {signIn}
            </a>
          </AccountGate>
          <AccountGate isSignedIn={isSignedIn} audience="user">
            <SignOutButton
              label={texts.signOut}
              error={texts.failed}
              page={localePath(locale)}
              className={QUIET_BUTTON}
            />
          </AccountGate>
        </div>
      </section>
      <div className="mt-6 flex items-center justify-between gap-2 border-t border-line pt-4">
        <form method="dialog">
          <button type="submit" className={BORDERED_BUTTON}>
            {texts.keys.done}
          </button>
        </form>
        {!isSignedIn && <DeleteDataButton label={device.deleteData} />}
      </div>
    </dialog>
  );
}
