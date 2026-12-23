import { be } from "@/content/legal/be";
import { en } from "@/content/legal/en";
import { ru } from "@/content/legal/ru";
import { type Locale, localePath } from "@/lib/locales";

/** Names of the legal documents in the addresses, in the order of the footer. */
export const LEGAL_DOCUMENTS = ["privacy", "terms"] as const;

/** Name of a legal document. */
type LegalDocument = (typeof LEGAL_DOCUMENTS)[number];

/** Part of a legal document. The texts can contain links in the form `[text](address)`. */
interface LegalSection {
  heading: string;
  paragraphs?: string[];
  items?: string[];
  /** Paragraphs after the list. */
  notes?: string[];
}

/** Legal document in one language. */
interface LegalText {
  title: string;
  description: string;
  date: string;
  intro: string;
  sections: LegalSection[];
}

/** Legal documents in one language. */
export type LegalTexts = Record<LegalDocument, LegalText>;

/** Legal documents in each language. */
export const legalTexts: Record<Locale, LegalTexts> = { en, be, ru };

/** Returns true if there is a legal document with this name. */
export function isLegalDocument(name: string): name is LegalDocument {
  return LEGAL_DOCUMENTS.some((document) => document === name);
}

/** Returns the path of a legal document without the language. */
export function legalPage(document: LegalDocument): string {
  return `/legal/${document}`;
}

/** Returns the path of a legal document in one language. */
export function legalPath(locale: Locale, document: LegalDocument): string {
  return localePath(locale, legalPage(document));
}
