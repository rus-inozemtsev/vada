/**
 * @see https://nextjs.org/docs/app/api-reference/components/font
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 */
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Analytics } from "@/components/Analytics";
import { CookieNotice } from "@/components/CookieNotice";
import type { Locale } from "@/lib/locales";
import { SIDEBAR_SCRIPT } from "@/lib/sidebar-script";
import { THEME_SCRIPT } from "@/lib/theme";
import { VISITOR_SCRIPT } from "@/lib/visitor";
import "@/app/globals.css";

const commissioner = localFont({
  src: "../fonts/commissioner.woff2",
  variable: "--font-commissioner",
  weight: "400 700",
  style: "oblique 0deg 12deg",
  display: "swap",
});

/** Properties of the document. */
interface DocumentProps {
  locale: Locale;
  /** Tells whether the page is the bookmark manager, which has its own color themes. */
  isApp?: boolean;
  children: ReactNode;
}

/**
 * Renders the HTML document in one language.
 *
 * - runs the scripts that describe the visitor and apply the theme and the form of the side panel before the first paint
 * - shows the page and the message about cookies
 */
export function Document({ locale, isApp = false, children }: DocumentProps) {
  return (
    <html
      lang={locale}
      data-product="vada"
      data-theme={isApp ? "app-dark" : undefined}
      className={`${commissioner.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: isApp
              ? `${VISITOR_SCRIPT};${THEME_SCRIPT}${SIDEBAR_SCRIPT}`
              : VISITOR_SCRIPT,
          }}
        />
      </head>
      <body>
        {children}
        <CookieNotice locale={locale} />
        <Analytics />
      </body>
    </html>
  );
}
