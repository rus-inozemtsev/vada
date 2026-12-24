/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/not-found
 */
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { type Locale, localePath } from "@/lib/locales";
import { messages } from "@/lib/messages";

/** Page for an address that does not exist. */
export function NotFoundPage({ locale }: { locale: Locale }) {
  const { notFound } = messages[locale];
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-page flex-col p-gutter">
      <title>{`${notFound.title} — Vada`}</title>
      <SiteHeader locale={locale} />
      <main className="flex max-w-text flex-1 flex-col items-start justify-center py-16">
        <h1 className="text-2xl leading-tight xs:text-3xl sm:text-4xl">
          {notFound.title}
        </h1>
        <p className="mt-4 text-xl">{notFound.text}</p>
        <Link
          href={localePath(locale)}
          className="ui-button ui-button-secondary ui-page-size mt-8"
        >
          {notFound.home}
        </Link>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
