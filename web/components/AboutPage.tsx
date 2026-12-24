import { Landing } from "@/components/Landing";
import type { Locale } from "@/lib/locales";
import { getSession } from "@/lib/session";

/** Landing page that is also available to signed-in visitors. */
export async function AboutPage({ locale }: { locale: Locale }) {
  const session = await getSession();
  return <Landing locale={locale} isSignedIn={session !== null} />;
}
