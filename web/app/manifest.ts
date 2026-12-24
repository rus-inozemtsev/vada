/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/metadata/manifest
 * @see https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest
 */
import type { MetadataRoute } from "next";
import icon192 from "@/images/icon-192.png";
import icon512 from "@/images/icon-512.png";
import maskable192 from "@/images/icon-maskable-192.png";
import maskable512 from "@/images/icon-maskable-512.png";
import screenNarrow from "@/images/screen-narrow.png";
import screenWide from "@/images/screen-wide.png";
import { APP_PATH } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { CREATE_PARAMETER, SHARE_PARAMETERS } from "@/lib/share";
import { THEME_COLORS } from "@/lib/theme";

/** Describes an image with its size. */
function describeImage(image: { src: string; width: number; height: number }) {
  return {
    src: image.src,
    sizes: `${image.width}x${image.height}`,
    type: "image/png",
  };
}

/** Describes the installed app: its name, icons, screenshots, main action and the page sharing. */
export default function manifest(): MetadataRoute.Manifest {
  const { description, manager } = messages.en;
  return {
    id: APP_PATH,
    start_url: APP_PATH,
    scope: "/",
    name: "Vada",
    short_name: "Vada",
    description,
    lang: "en",
    display: "standalone",
    background_color: THEME_COLORS.dark,
    theme_color: THEME_COLORS.dark,
    icons: [
      ...[icon192, icon512].map(describeImage),
      ...[maskable192, maskable512].map((image) => ({
        ...describeImage(image),
        purpose: "maskable" as const,
      })),
    ],
    screenshots: [
      { ...describeImage(screenWide), form_factor: "wide" },
      { ...describeImage(screenNarrow), form_factor: "narrow" },
    ],
    shortcuts: [
      { name: manager.addBookmark, url: `${APP_PATH}?${CREATE_PARAMETER}` },
    ],
    share_target: {
      action: APP_PATH,
      method: "GET",
      enctype: "application/x-www-form-urlencoded",
      params: SHARE_PARAMETERS,
    },
  };
}
