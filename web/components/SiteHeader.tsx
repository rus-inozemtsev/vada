import type { ReactNode } from "react";
import { Brand } from "@/components/Brand";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { docsUrl } from "@/lib/docs";
import { authPageUrl } from "@/lib/env";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { TEXT_BUTTON } from "@/lib/styles";

/** Properties of the header. */
interface SiteHeaderProps {
  locale: Locale;
  /** Path of the page without the language. */
  page?: string;
  /** Menu that takes the place of the languages and the link to the sign-in. */
  menu?: ReactNode;
}

/** Header of the pages of the site. */
export function SiteHeader({ locale, page, menu }: SiteHeaderProps) {
  const { docs, languages, signIn } = messages[locale];
  return (
    <header className="flex h-10 items-center gap-3 text-base sm:gap-6">
      <span className="mr-auto">
        <Brand locale={locale} />
      </span>
      {menu ?? (
        <>
          <a
            href={docsUrl(locale)}
            className={`hidden sm:inline ${TEXT_BUTTON}`}
          >
            {docs}
          </a>
          <LanguageSwitcher current={locale} label={languages} page={page} />
          <a href={authPageUrl("/sign-in", locale)} className={TEXT_BUTTON}>
            {signIn}
          </a>
        </>
      )}
    </header>
  );
}
