/**
 * @see https://tailwindcss.com/docs/responsive-design
 */
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { Waves } from "@/components/Waves";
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
    <div className="mx-auto flex min-h-svh w-full max-w-page flex-col p-gutter">
      <SiteHeader locale={locale} menu={menu} />
      <main className="flex flex-1 flex-col justify-center gap-16 py-16">
        <section className="grid items-center gap-10 md:grid-cols-[1fr_auto] md:gap-16">
          <div>
            <h1 className="text-4xl leading-tight text-balance sm:text-5xl sm:leading-tight">
              {texts.headline}
            </h1>
            <p className="mt-4 max-w-xl text-xl">{texts.lead}</p>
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
          <Waves
            className="order-first size-40 rounded-[32px] bg-brand-tile p-4 text-brand-stitch md:order-none md:size-72 md:rounded-[48px] md:p-7"
            label={texts.ornament}
            isAnimated
          />
        </section>
        <ul className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {texts.features.map(({ title, text }) => (
            <li key={title} className="border-t-2 border-brand-line pt-4">
              <h2 className="text-xl text-brand-text">{title}</h2>
              <p className="mt-1">{text}</p>
            </li>
          ))}
        </ul>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
