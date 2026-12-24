/**
 * @see https://tailwindcss.com/docs/responsive-design
 */
import { AppPreview } from "@/components/AppPreview";
import { Footer } from "@/components/Footer";
import { Illustration } from "@/components/Illustration";
import { SiteHeader } from "@/components/SiteHeader";
import { Water } from "@/components/Water";
import { DOWNLOAD_URL } from "@/lib/download";
import { appLink, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { BRAND_BUTTON, TEXT_BUTTON } from "@/lib/styles";

/** First columns of the advantages: every second row is shifted to the right like a wave. */
const COLUMNS = [
  "md:col-start-1",
  "md:col-start-6",
  "md:col-start-4",
  "md:col-start-9",
];

/** Page about the product. Its main button opens the bookmarks. */
export function Landing({ locale }: { locale: Locale }) {
  const texts = messages[locale];
  return (
    <div className="flex min-h-svh flex-col">
      <div className="mx-auto w-full max-w-page px-gutter pt-gutter">
        <SiteHeader locale={locale} />
      </div>
      <main className="flex-1 py-16">
        <section className="mx-auto mb-16 grid max-w-page grid-cols-[minmax(0,1fr)] items-end gap-10 px-gutter lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-14">
          <div>
            <h1 className="text-4xl leading-tight text-balance sm:text-5xl sm:leading-tight">
              {texts.headline}
            </h1>
            <p className="mt-4 max-w-xl text-xl text-pretty">{texts.lead}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a href={appLink(locale)} className={BRAND_BUTTON}>
                <span className="signed-in:hidden">{texts.start}</span>
                <span className="hidden signed-in:inline">{texts.open}</span>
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
        <ul className="mx-auto mt-16 grid max-w-page gap-x-8 gap-y-12 px-gutter sm:grid-cols-2 md:grid-cols-12 lg:gap-y-16">
          {texts.features.map(({ illustration, title, text }, index) => (
            <li
              key={illustration}
              className={`flex gap-5 sm:block md:col-span-4 ${COLUMNS[index % COLUMNS.length]}`}
            >
              <Illustration
                name={illustration}
                className="size-16 shrink-0 sm:size-18"
              />
              <div className="sm:mt-4">
                <h2 className="text-xl">{title}</h2>
                <p className="mt-1 text-base text-muted">{text}</p>
              </div>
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
