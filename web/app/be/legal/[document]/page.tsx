import { LegalPage } from "@/components/LegalPage";
import { legalMetadata } from "@/lib/metadata";

/** Properties of the page. */
interface PageProps {
  params: Promise<{ document: string }>;
}

export const generateMetadata = async ({ params }: PageProps) =>
  legalMetadata("be", (await params).document);

export default async function Page({ params }: PageProps) {
  return <LegalPage locale="be" document={(await params).document} />;
}
