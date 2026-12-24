/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import { StudioLink } from "@/components/StudioLink";
import { Waves } from "@/components/Waves";
import { LOCALES, type Locale } from "@/lib/locales";

/** Styles of the link with the mark and the name. */
const NAME =
  "inline-flex items-center gap-2.5 text-xl font-semibold tracking-tight";

/** Properties of the brand. */
interface BrandProps {
  locale: Locale;
  /** Page that opens with a request to the server. Without it the link opens the main page in this language. */
  href?: string;
}

/** Renders the mark and the name of the product with links to the product and the studio. */
export function Brand({ locale, href }: BrandProps) {
  const name = (
    <>
      <Waves className="size-8 text-brand-text app-dark:text-brand-tile" />
      Vada
    </>
  );
  return (
    <span className="inline-flex items-center gap-2">
      {href ? (
        <a href={href} className={NAME}>
          {name}
        </a>
      ) : (
        <Link href={LOCALES[locale]} className={NAME}>
          {name}
        </Link>
      )}
      <StudioLink locale={locale} />
    </span>
  );
}
