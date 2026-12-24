/**
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset
 */

/** Key of the local storage record about the closed cookie notice. */
export const COOKIE_NOTICE_KEY = "cookie-notice";

/** Value that marks the cookie notice as closed. */
export const COOKIE_NOTICE_CLOSED = "closed";

/** Key of the local storage record about the sign-in that earlier versions left. */
const OLD_SIGN_IN_KEY = "signed-in";

/**
 * Inline script that describes the visitor in the attributes of the document.
 *
 * - marks the devices of Apple, whose keyboards have their own names of the keys
 * - copies the mark of the closed cookie notice from the local storage
 * - deletes the record of the earlier versions
 */
export const VISITOR_SCRIPT = `(() => {
  if (/Mac|iP(hone|ad)/.test(navigator.platform)) {
    document.documentElement.dataset.platform = "apple";
  }
  try {
    const notice = localStorage.getItem("${COOKIE_NOTICE_KEY}");
    if (notice) {
      document.documentElement.dataset.cookieNotice = notice;
    }
    localStorage.removeItem("${OLD_SIGN_IN_KEY}");
  } catch {}
})();`;
