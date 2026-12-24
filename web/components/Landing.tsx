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
          <div className="lg:relative lg:z-10 lg:translate-y-36">
            <AppPreview locale={locale} />
          </div>
        </section>
        <Water />
        <div className="mx-auto mt-16 grid max-w-page gap-x-16 gap-y-12 px-gutter lg:mt-24 lg:grid-cols-[5fr_7fr]">
          <ul className="grid content-start gap-y-10">
            {texts.commonFeatures.map(({ illustration, title, text }) => (
              <li key={illustration} className="flex gap-5">
                <Illustration
                  name={illustration}
                  className="size-16 shrink-0"
                />
                <div>
                  <h2 className="text-xl">{title}</h2>
                  <p className="mt-1 text-base text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <div>
            <Illustration
              name={texts.mainFeature.illustration}
              className="size-26 lg:size-40"
            />
            <h2 className="mt-5 text-3xl leading-tight text-balance lg:text-4xl lg:leading-tight">
              {texts.mainFeature.title}
            </h2>
            <p className="mt-3 max-w-lg text-xl text-pretty text-muted">
              {texts.mainFeature.text}
            </p>
          </div>
          <ul className="grid gap-x-12 gap-y-10 sm:grid-cols-[5fr_4fr_3fr] lg:col-span-2 lg:mt-4">
            {texts.ownFeatures.map(({ illustration, title, text }) => (
              <li key={illustration} className="flex gap-5 sm:block">
                <Illustration
                  name={illustration}
                  className="size-16 shrink-0"
                />
                <div className="sm:mt-4">
                  <h2 className="text-xl">{title}</h2>
                  <p className="mt-1 text-base text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <div className="mx-auto w-full max-w-page px-gutter pb-gutter">
        <Footer locale={locale} />
      </div>
    </div>
  );
}
