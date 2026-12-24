import { Brand } from "@/components/Brand";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { docsUrl } from "@/lib/docs";
import { appLink, type Locale, SIGN_IN_PATH } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { TEXT_BUTTON } from "@/lib/styles";

/** Properties of the header. */
interface SiteHeaderProps {
  locale: Locale;
  /** Path of the page without the language. */
  page?: string;
}

/** Header of the pages of the site. */
export function SiteHeader({ locale, page }: SiteHeaderProps) {
  const { docs, languages, signIn } = messages[locale];
  return (
    <header className="flex h-10 items-center gap-3 text-base sm:gap-6">
      <span className="mr-auto">
        <Brand locale={locale} />
      </span>
      <a
        href={docsUrl(locale)}
        className={`hidden lowercase sm:inline ${TEXT_BUTTON}`}
      >
        {docs}
      </a>
      <LanguageSwitcher current={locale} label={languages} page={page} />
      <a
        href={appLink(locale, SIGN_IN_PATH)}
        className={`lowercase signed-in:hidden ${TEXT_BUTTON}`}
      >
        {signIn}
      </a>
    </header>
  );
}
