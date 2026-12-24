/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import { docsUrl } from "@/lib/docs";
import { DOWNLOAD_URL } from "@/lib/download";
import { LEGAL_DOCUMENTS, legalPath, legalTexts } from "@/lib/legal";
import { LOCALES, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";

/** GitHub account with the source code of all products. */
const GITHUB_URL = "https://github.com/rus-inozemtsev";

/** Year when the product appeared. */
const START_YEAR = 2026;

/** Styles of a footer link. */
const LINK_CLASS =
  "border-b border-foreground/25 hover:border-foreground hover:text-foreground";

/**
 * Renders the footer of the site in one language.
 *
 * - shows the title of the product with a link to the main page
 * - shows links to the documentation, to the Mac app, to the legal pages and to the GitHub account
 * - shows the years of the product
 */
export function Footer({ locale }: { locale: Locale }) {
  const year = new Date().getFullYear();
  return (
    <footer className="flex flex-col gap-6 text-base text-muted lg:flex-row lg:items-baseline lg:gap-4 lg:text-sm">
      <p>
        <Link href={LOCALES[locale]} className={LINK_CLASS}>
          {messages[locale].title}
        </Link>
      </p>
      <nav className="flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:gap-x-4 lg:ml-auto lg:flex-nowrap">
        <a href={docsUrl(locale)} className={LINK_CLASS}>
          {messages[locale].docs}
        </a>
        <a href={DOWNLOAD_URL} className={`hidden sm:inline ${LINK_CLASS}`}>
          {messages[locale].download}
        </a>
        {LEGAL_DOCUMENTS.map((document) => (
          <Link
            key={document}
            href={legalPath(locale, document)}
            className={LINK_CLASS}
          >
            {legalTexts[locale][document].title}
          </Link>
        ))}
        <a href={GITHUB_URL} className={LINK_CLASS}>
          GitHub
        </a>
      </nav>
      <p>{year > START_YEAR ? `${START_YEAR}–${year}` : START_YEAR}</p>
    </footer>
  );
}
