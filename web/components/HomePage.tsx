import { Landing } from "@/components/Landing";
import { Manager } from "@/components/Manager";
import { accountUrl } from "@/lib/env";
import type { Locale } from "@/lib/locales";
import { getFolders } from "@/lib/session";

/** Home page: the bookmarks of a signed-in visitor, or the landing page. */
export async function HomePage({ locale }: { locale: Locale }) {
  const folders = await getFolders();
  return (
    <div lang={locale}>
      {folders ? (
        <Manager
          locale={locale}
          initialFolders={folders}
          accountUrl={accountUrl()}
        />
      ) : (
        <Landing locale={locale} />
      )}
    </div>
  );
}
