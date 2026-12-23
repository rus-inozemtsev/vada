/**
 * @see https://nextjs.org/docs/app/api-reference/functions/not-found
 */
import { notFound } from "next/navigation";
import { Brand } from "@/components/Brand";
import { Footer } from "@/components/Footer";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { RichText } from "@/components/RichText";
import { isLegalDocument, legalPage, legalTexts } from "@/lib/legal";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";

/** Properties of the legal page. */
interface LegalPageProps {
  locale: Locale;
  document: string;
}

/**
 * Renders a legal document in one language.
 *
 * - shows the "not found" page if there is no such document
 * - shows the header, the text and the footer
 */
export function LegalPage({ locale, document }: LegalPageProps) {
  if (!isLegalDocument(document)) {
    notFound();
  }
  const { title, date, intro, sections } = legalTexts[locale][document];
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-5xl flex-col px-6 py-6">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <span className="mr-auto">
          <Brand locale={locale} />
        </span>
        <LanguageSwitcher
          current={locale}
          label={messages[locale].languages}
          page={legalPage(document)}
        />
      </header>
      <main className="flex w-full max-w-3xl flex-1 flex-col gap-4 self-center py-14">
        <h1 className="text-4xl leading-tight">{title}</h1>
        <p className="text-muted">{date}</p>
        <p>{intro}</p>
        {sections.map(
          ({ heading, paragraphs = [], items = [], notes = [] }) => (
            <section key={heading} className="flex flex-col gap-3 pt-4">
              <h2 className="text-2xl">{heading}</h2>
              {paragraphs.map((text) => (
                <p key={text}>
                  <RichText text={text} />
                </p>
              ))}
              {items.length > 0 && (
                <ul className="flex list-disc flex-col gap-2 pl-5">
                  {items.map((text) => (
                    <li key={text}>
                      <RichText text={text} />
                    </li>
                  ))}
                </ul>
              )}
              {notes.map((text) => (
                <p key={text}>
                  <RichText text={text} />
                </p>
              ))}
            </section>
          ),
        )}
      </main>
      <Footer locale={locale} />
    </div>
  );
}
