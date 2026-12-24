import { Landing } from "@/components/Landing";
import { loadAccountMenu } from "@/lib/account-menu";
import { ABOUT_PAGE, type Locale } from "@/lib/locales";

/** Landing page that is also available to signed-in visitors. */
export async function AboutPage({ locale }: { locale: Locale }) {
  return (
    <Landing locale={locale} menu={await loadAccountMenu(locale, ABOUT_PAGE)} />
  );
}
