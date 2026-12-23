import { Landing } from "@/components/Landing";
import { Manager } from "@/components/Manager";
import { accountUrl } from "@/lib/env";
import type { Locale } from "@/lib/locales";
import { getSession } from "@/lib/session";

/** Home page: the bookmarks of a signed-in visitor, or the landing page. */
export async function HomePage({ locale }: { locale: Locale }) {
  const session = await getSession();
  return (
    <div lang={locale}>
      {session ? (
        <Manager
          locale={locale}
          account={session.account}
          initialFolders={session.folders}
          accountUrl={accountUrl()}
        />
      ) : (
        <Landing locale={locale} />
      )}
    </div>
  );
}
