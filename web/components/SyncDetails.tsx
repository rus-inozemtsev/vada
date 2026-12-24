/**
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/RelativeTimeFormat
 */
"use client";

import { dateLocales } from "@/lib/dates";
import { library } from "@/lib/library";
import type { Locale } from "@/lib/locales";
import type { Messages } from "@/lib/messages";
import { useStore } from "@/lib/store";
import { syncStatus } from "@/lib/sync";

/** Properties of the details. */
interface SyncDetailsProps {
  locale: Locale;
  /** Address of the service. */
  server: string;
  texts: { account: string } & Pick<
    Messages["device"],
    "failedReason" | "last" | "never" | "offlineReason" | "server"
  >;
}

/** Writes the date and the time, with a word in place of the date if it is today. */
function formatTime(value: number, locale: Locale): string {
  const date = new Date(value);
  const locales = dateLocales(locale);
  const isToday = date.toDateString() === new Date().toDateString();
  const day = isToday
    ? new Intl.RelativeTimeFormat(locales, { numeric: "auto" }).format(0, "day")
    : date.toLocaleDateString(locales, { dateStyle: "medium" });
  return `${day}, ${date.toLocaleTimeString(locales, { timeStyle: "short" })}`;
}

/** Account, server, time of the last exchange and the reason of a failure. */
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
        <p role="alert" className="ui-error">
          {status === "offline" ? texts.offlineReason : texts.failedReason}
        </p>
      )}
    </>
  );
}
