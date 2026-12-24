/**
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-metadata
 * @see https://nextjs.org/docs/app/api-reference/functions/connection
 * @see https://nextjs.org/docs/app/getting-started/images#local-images
 */
import type { Metadata } from "next";
import type { StaticImageData } from "next/image";
import { connection } from "next/server";
import { publicUrl } from "@/lib/env";
import { isLegalDocument, legalPage, legalTexts } from "@/lib/legal";
import {
  ABOUT_PAGE,
  type Locale,
  localePath,
  localePaths,
} from "@/lib/locales";
import previewBe from "@/images/preview-be.png";
import previewEn from "@/images/preview-en.png";
import previewRu from "@/images/preview-ru.png";
import { messages } from "@/lib/messages";

/** Color of the browser interface around the page. */
export const THEME_COLOR = "oklch(98% 0.016 73.684)";

/** Preview pictures of the site by language. */
const PREVIEWS: Record<Locale, StaticImageData> = {
  en: previewEn,
  be: previewBe,
  ru: previewRu,
};

/** Title and description of a page. */
interface PageTexts {
  title: string;
  description: string;
}

/**
 * Builds the metadata of a page in one language.
 *
 * - waits for a request to read the public address
 * - sets the canonical address and the addresses in the other languages
 * - fills the preview card
 */
async function pageMetadata(
  locale: Locale,
  { title, description }: PageTexts,
  page?: string,
): Promise<Metadata> {
  await connection();
  const paths = localePaths(page);
  const url = paths[locale];
  const { src, width, height } = PREVIEWS[locale];
  return {
    metadataBase: publicUrl(),
    title,
    description,
    alternates: {
      canonical: url,
      languages: { ...paths, "x-default": paths.en },
    },
    openGraph: {
      type: "website",
      siteName: "Vada",
      url,
      title,
      description,
      images: [{ url: src, width, height }],
    },
    twitter: { card: "summary_large_image" },
  };
}

/** Builds the metadata of the home page in one language. */
export function homeMetadata(locale: Locale): Promise<Metadata> {
  return pageMetadata(locale, messages[locale]);
}

/** Builds the metadata of the landing page for signed-in visitors. The home page is its canonical address. */
export async function aboutMetadata(locale: Locale): Promise<Metadata> {
  return {
    ...(await pageMetadata(locale, messages[locale], ABOUT_PAGE)),
    alternates: { canonical: localePath(locale) },
  };
}

/** Builds the metadata of a legal page. Returns no metadata if there is no such document. */
export async function legalMetadata(
  locale: Locale,
  document: string,
): Promise<Metadata> {
  if (!isLegalDocument(document)) {
    return {};
  }
  const { title, description } = legalTexts[locale][document];
  return pageMetadata(
    locale,
    { title: `${title} — Vada`, description },
    legalPage(document),
  );
}
