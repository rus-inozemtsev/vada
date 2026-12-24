/**
 * @see https://tailwindcss.com/docs/responsive-design
 */
import { Brand } from "@/components/Brand";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { docsUrl } from "@/lib/docs";
import { appLink, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { TOUCH_AREA } from "@/lib/styles";

/** Properties of the header. */
interface SiteHeaderProps {
  locale: Locale;
  /** Path of the page without the language. */
  page?: string;
  /** The link to the app is the main button of the landing page on narrow screens. */
  isLanding?: boolean;
}

/**
 * Header of the pages of the site.
 *
 * - shows the brand, the documentation, the languages and the link to the app in one row
 * - moves the documentation and the languages to the second row on narrow screens
 */
export function SiteHeader({
  locale,
  page,
  isLanding = false,
}: SiteHeaderProps) {
  const { docs, languages, open, openInBrowser } = messages[locale];
  return (
    <header className="flex flex-wrap items-center gap-y-4 text-base">
      <Brand locale={locale} />
      <a
        href={appLink(locale)}
        className={`ui-button ui-page-size ml-auto md:hidden ${isLanding ? "ui-button-brand" : "ui-button-secondary"}`}
      >
        {open}
      </a>
      <div className="flex w-full items-center md:ml-8 md:w-auto md:flex-1">
        <a
          href={docsUrl(locale)}
          className={`rounded-sm lowercase underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-foreground/30 ${TOUCH_AREA}`}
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
