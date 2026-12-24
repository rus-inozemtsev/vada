/**
 * @see https://tailwindcss.com/docs/responsive-design
 */
import type { ReactNode } from "react";
import { AppPreview } from "@/components/AppPreview";
import { Footer } from "@/components/Footer";
import { Illustration } from "@/components/Illustration";
import { SiteHeader } from "@/components/SiteHeader";
import { Water } from "@/components/Water";
import { DOWNLOAD_URL } from "@/lib/download";
import { authPageUrl } from "@/lib/env";
import { type Locale, localePath } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { BRAND_BUTTON, TEXT_BUTTON } from "@/lib/styles";

/** Properties of the landing page. */
interface LandingProps {
  locale: Locale;
  /** Menu of a signed-in visitor. With it the page links to the bookmarks. */
  menu?: ReactNode;
}

/** Page about the product. */
export function Landing({ locale, menu }: LandingProps) {
  const texts = messages[locale];
  return (
    <div className="flex min-h-svh flex-col">
      <div className="mx-auto w-full max-w-page px-gutter pt-gutter">
        <SiteHeader locale={locale} menu={menu} />
      </div>
      <main className="flex-1 py-16">
        <section className="mx-auto mb-16 grid max-w-page grid-cols-[minmax(0,1fr)] items-center gap-10 px-gutter lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-14">
          <div>
            <h1 className="text-4xl leading-tight text-balance sm:text-5xl sm:leading-tight">
              {texts.headline}
            </h1>
            <p className="mt-4 max-w-xl text-xl text-pretty">{texts.lead}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href={
                  menu ? localePath(locale) : authPageUrl("/sign-up", locale)
                }
                className={BRAND_BUTTON}
              >
                {menu ? texts.openBookmarks : texts.start}
              </a>
              <a
                href={DOWNLOAD_URL}
                className={`hidden sm:inline ${TEXT_BUTTON}`}
              >
                {texts.download}
              </a>
            </div>
          </div>
          <AppPreview locale={locale} />
        </section>
        <Water />
        <ul className="mx-auto mt-16 grid max-w-page gap-x-8 px-gutter gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {texts.features.map(({ illustration, title, text }) => (
            <li
              key={illustration}
              className="grid grid-cols-[auto_1fr] content-start gap-x-5 sm:block"
            >
              <Illustration
                name={illustration}
                className="row-span-2 size-16 sm:size-18"
              />
              <h2 className="text-xl sm:mt-4">{title}</h2>
              <p className="mt-1 text-base text-muted">{text}</p>
            </li>
          ))}
        </ul>
      </main>
      <div className="mx-auto w-full max-w-page px-gutter pb-gutter">
        <Footer locale={locale} />
      </div>
    </div>
  );
}
