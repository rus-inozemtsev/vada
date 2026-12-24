/**
 * @see https://nextjs.org/docs/app/api-reference/functions/not-found
 */
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { Footer } from "@/components/Footer";
import { RichText } from "@/components/RichText";
import { SiteHeader } from "@/components/SiteHeader";
import { loadAccountMenu } from "@/lib/account-menu";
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
export async function LegalPage({ locale, document }: LegalPageProps) {
  if (!isLegalDocument(document)) {
    notFound();
  }
  const page = legalPage(document);
  const { title, date, intro, sections } = legalTexts[locale][document];
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-page flex-col p-gutter">
      <SiteHeader
        locale={locale}
        page={page}
        menu={await loadAccountMenu(locale, page)}
      />
      <main className="w-full max-w-text flex-1 py-16">
        <article className="document">
          <h1>{title}</h1>
          <p className="text-muted">{date}</p>
          <p>{intro}</p>
          {sections.map(
            ({ heading, paragraphs = [], items = [], notes = [] }) => (
              <Fragment key={heading}>
                <h2>{heading}</h2>
                {paragraphs.map((text) => (
                  <p key={text}>
                    <RichText text={text} />
                  </p>
                ))}
                {items.length > 0 && (
                  <ul>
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
              </Fragment>
            ),
          )}
        </article>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
