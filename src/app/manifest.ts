import type { MetadataRoute } from "next"
import { APP_DESCRIPTION, APP_NAME } from "@/lib/app-name"
import { LOGO_COLORS } from "@/lib/logo"
import { HOME_PATH } from "@/lib/login-url"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME,
    short_name: APP_NAME,
    description: APP_DESCRIPTION,
    lang: "fr",
    // Who is not signed in is sent to the sign-in page from there.
    start_url: HOME_PATH,
    display: "standalone",
    theme_color: LOGO_COLORS.violet,
    // The top of the background of the pages (--fond-page).
    background_color: "#F8F7FF",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  }
}
