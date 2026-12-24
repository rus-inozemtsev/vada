/**
 * @see https://tailwindcss.com/docs/responsive-design
 */
import { Brand } from "@/components/Brand";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { docsUrl } from "@/lib/docs";
import { appLink, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";

/** Properties of the header. */
interface SiteHeaderProps {
  locale: Locale;
  /** Path of the page without the language. */
  page?: string;
}

/**
 * Header of the pages of the site.
 *
 * - shows the brand, the documentation, the languages and the link to the app in one row
 * - moves the documentation and the languages to the second row on narrow screens
 */
export function SiteHeader({ locale, page }: SiteHeaderProps) {
  const { docs, languages, open, openInBrowser } = messages[locale];
  return (
    <header className="flex flex-wrap items-center gap-y-4 text-base">
      <Brand locale={locale} />
      <a
        href={appLink(locale)}
        className="ui-button ui-button-brand ui-page-size ml-auto md:hidden"
      >
        {open}
      </a>
      <div className="flex w-full items-center md:ml-8 md:w-auto md:flex-1">
        <a
          href={docsUrl(locale)}
          className="lowercase underline-offset-4 hover:underline"
        >
          {docs}
        </a>
        <div className="ml-auto">
          <LanguageSwitcher current={locale} label={languages} page={page} />
        </div>
        <a
          href={appLink(locale)}
          className="ui-button ui-button-secondary ui-page-size ml-6 max-md:hidden"
        >
          {openInBrowser}
        </a>
      </div>
    </header>
  );
}
