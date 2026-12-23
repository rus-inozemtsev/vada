import { LegalPage } from "@/components/LegalPage";
import { legalMetadata } from "@/lib/metadata";

/** Properties of the page. */
interface PageProps {
  params: Promise<{ document: string }>;
}

export const generateMetadata = async ({ params }: PageProps) =>
  legalMetadata("ru", (await params).document);

export default async function Page({ params }: PageProps) {
  return <LegalPage locale="ru" document={(await params).document} />;
}
