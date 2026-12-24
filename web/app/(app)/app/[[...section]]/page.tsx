/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes#optional-catch-all-segments
 */
import { Workspace } from "@/components/Workspace";
import { appLocale } from "@/lib/app-locale";
import { appMetadata } from "@/lib/metadata";
import { getSession } from "@/lib/session";

export const generateMetadata = async () => appMetadata(await appLocale());

/** Properties of the page. */
interface PageProps {
  params: Promise<{ section?: string[] }>;
}

/** Bookmark manager. A visitor without a session sees the bookmarks of the browser. */
export default async function Page({ params }: PageProps) {
  const section = (await params).section?.[0] ?? "all";
  const [locale, session] = await Promise.all([
    appLocale(),
    getSession(section),
  ]);
  return <Workspace locale={locale} session={session} section={section} />;
}
