/**
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/RelativeTimeFormat
 */
"use client";

import { library } from "@/lib/library";
import type { Locale } from "@/lib/locales";
import type { Messages } from "@/lib/messages";
import { useStore } from "@/lib/store";
import { BORDERED_BUTTON } from "@/lib/styles";
import { sync, syncStatus } from "@/lib/sync";

/** Properties of the details. */
interface SyncDetailsProps {
  locale: Locale;
  /** Address of the service. */
  server: string;
  texts: { account: string } & Pick<
    Messages["device"],
    | "failedReason"
    | "last"
    | "never"
    | "offlineReason"
    | "retry"
    | "server"
    | "syncNow"
  >;
}

/** Writes the date and the time, with a word in place of the date if it is today. */
function formatTime(value: number, locale: Locale): string {
  const date = new Date(value);
  const isToday = date.toDateString() === new Date().toDateString();
  const day = isToday
    ? new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(0, "day")
    : date.toLocaleDateString(locale, { dateStyle: "medium" });
  return `${day}, ${date.toLocaleTimeString(locale, { timeStyle: "short" })}`;
}

/** Account, server and time of the last exchange with a button that starts a new one. */
export function SyncDetails({ locale, server, texts }: SyncDetailsProps) {
  const data = useStore(library);
  const status = useStore(syncStatus);
  if (!data?.user) {
    return null;
  }
  const { name, email } = data.user;
  const hasFailed = status === "failed" || status === "offline";
  const rows = [
    {
      label: texts.account,
      value: (
        <>
          {name && <span className="block">{name}</span>}
          <span className={name ? "block text-muted" : "block"}>{email}</span>
        </>
      ),
    },
    { label: texts.server, value: server },
    {
      label: texts.last,
      value: data.syncedAt ? formatTime(data.syncedAt, locale) : texts.never,
    },
  ];
  return (
    <>
      <dl className="flex flex-col gap-2">
        {rows.map(({ label, value }) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="shrink-0 text-muted">{label}</dt>
            <dd className="min-w-0 text-right break-words">{value}</dd>
          </div>
        ))}
      </dl>
      {hasFailed && (
        <p role="alert" className="text-danger">
          {status === "offline" ? texts.offlineReason : texts.failedReason}
        </p>
      )}
      {status !== "signedOut" && (
        <button
          type="button"
          disabled={status === "syncing"}
          onClick={() => void sync()}
          className={`self-start ${BORDERED_BUTTON}`}
        >
          {hasFailed ? texts.retry : texts.syncNow}
        </button>
      )}
    </>
  );
}
