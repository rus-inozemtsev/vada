import { LegalPage } from "@/components/LegalPage";
import { LEGAL_DOCUMENTS } from "@/lib/legal";
import { legalMetadata } from "@/lib/metadata";

/** Properties of the page. */
interface PageProps {
  params: Promise<{ document: string }>;
}

export const generateStaticParams = () =>
  LEGAL_DOCUMENTS.map((document) => ({ document }));

export const generateMetadata = async ({ params }: PageProps) =>
  legalMetadata("en", (await params).document);

export default async function Page({ params }: PageProps) {
  return <LegalPage locale="en" document={(await params).document} />;
}
