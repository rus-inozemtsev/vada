/** Texts of the errors of a change. */
export interface ErrorTexts {
  exists: string;
  failed: string;
  invalidUrl: string;
  /** Text for an app that keeps the data in a file. */
  notWritten?: string;
}

/** Returns the text of an error for the user. */
export function errorText(texts: ErrorTexts, code: string): string {
  switch (code) {
    case "invalid_url":
      return texts.invalidUrl;
    case "bookmark_exists":
      return texts.exists;
    case "not_written":
      return texts.notWritten ?? texts.failed;
    default:
      return texts.failed;
  }
}
