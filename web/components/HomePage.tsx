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
    <div className="flex min-h-svh flex-col">
      <Manager
        locale={locale}
        account={session.account}
        initialFolders={session.folders}
        accountUrl={accountUrl(locale)}
      />
      <div className="mx-auto w-full max-w-5xl px-6 py-6">
        <Footer locale={locale} />
      </div>
    </div>
  );
}
