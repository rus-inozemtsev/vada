/**
 * @see https://nextjs.org/docs/app/api-reference/functions/not-found
 */
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { RichText } from "@/components/RichText";
import { SiteHeader } from "@/components/SiteHeader";
import { isLegalDocument, legalPage, legalTexts } from "@/lib/legal";
import type { Locale } from "@/lib/locales";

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
    <div className="mx-auto flex min-h-svh w-full max-w-page flex-col p-gutter">
      <SiteHeader locale={locale} page={legalPage(document)} />
      <main className="flex w-full max-w-text flex-1 flex-col gap-4 py-16">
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
