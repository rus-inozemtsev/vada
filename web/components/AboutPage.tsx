import { AccountMenu } from "@/components/AccountMenu";
import { Landing } from "@/components/Landing";
import { accountUrl } from "@/lib/env";
import { ABOUT_PAGE, type Locale } from "@/lib/locales";
import { getSession } from "@/lib/session";

/** Landing page that is also available to signed-in visitors. */
export async function AboutPage({ locale }: { locale: Locale }) {
  const session = await getSession();
  return (
    <Landing
      locale={locale}
      menu={
        session && (
          <AccountMenu
            locale={locale}
            account={session.account}
            accountUrl={accountUrl(locale)}
            page={ABOUT_PAGE}
          />
        )
      }
    />
  );
}
