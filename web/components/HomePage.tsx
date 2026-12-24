import { Footer } from "@/components/Footer";
import { Landing } from "@/components/Landing";
import { Manager } from "@/components/Manager";
import { accountUrl } from "@/lib/env";
import type { Locale } from "@/lib/locales";
import { getSession } from "@/lib/session";

/** Home page: the bookmarks of a signed-in visitor, or the landing page. */
export async function HomePage({ locale }: { locale: Locale }) {
  const session = await getSession();
  if (!session) {
    return <Landing locale={locale} />;
  }
  return (
    <Manager
      locale={locale}
      account={session.account}
      initialFolders={session.folders}
      accountUrl={accountUrl(locale)}
      footer={<Footer locale={locale} isCompact />}
    />
  );
}
