/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import { StudioLink } from "@/components/StudioLink";
import { Waves } from "@/components/Waves";
import { LOCALES, type Locale } from "@/lib/locales";

/** Renders the mark and the name of the product with links to the home page and the studio. */
export function Brand({ locale }: { locale: Locale }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Link
        href={LOCALES[locale]}
        className="inline-flex items-center gap-2.5 text-xl font-semibold tracking-tight"
      >
        <Waves className="size-8 text-brand-text" />
        Vada
      </Link>
      <StudioLink locale={locale} />
    </span>
  );
}
