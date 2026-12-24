/** Texts of the errors of a change. */
export interface ErrorTexts {
  exists: string;
  failed: string;
  invalidUrl: string;
}

/** Returns the text of an error for the user. */
export function errorText(texts: ErrorTexts, code: string): string {
  switch (code) {
    case "invalid_url":
      return texts.invalidUrl;
    case "bookmark_exists":
      return texts.exists;
    default:
      return texts.failed;
  }
}
