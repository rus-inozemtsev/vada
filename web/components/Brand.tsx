import { StudioLink } from "@/components/StudioLink";
import { Waves } from "@/components/Waves";
import type { Locale } from "@/lib/locales";

/** Renders the mark and the name of the product with a link to the studio. */
export function Brand({ locale }: { locale: Locale }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="inline-flex items-center gap-2.5 font-heading text-xl font-semibold tracking-tight">
        <Waves className="size-8" />
        vada
      </span>
      <StudioLink locale={locale} />
    </span>
  );
}
