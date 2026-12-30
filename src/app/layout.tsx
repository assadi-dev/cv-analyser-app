import type { Metadata, Viewport } from "next"
import { NuqsAdapter } from "nuqs/adapters/next/app"
import { MotionProvider } from "@/components/providers/MotionProvider"
import { QueryProvider } from "@/components/providers/QueryProvider"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { fontVariables } from "./fonts"
import "./globals.css"
import { APP_DESCRIPTION, APP_NAME } from "@/lib/app-name"
import { LOGO_COLORS } from "@/lib/logo"

export const metadata: Metadata = {
  // The public address: links shared elsewhere need a whole URL for their image.
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  applicationName: APP_NAME,
  title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
  description: APP_DESCRIPTION,
  openGraph: { type: "website", locale: "fr_FR", siteName: APP_NAME },
  twitter: { card: "summary_large_image" },
  appleWebApp: { capable: true, title: APP_NAME },
}

export const viewport: Viewport = { themeColor: LOGO_COLORS.violet }

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" className={fontVariables}>
      <body>
        <Toaster position="bottom-center" />
        <MotionProvider>
          <TooltipProvider>
            <NuqsAdapter>
              <QueryProvider>
                {children}
              </QueryProvider>
            </NuqsAdapter>
          </TooltipProvider>
        </MotionProvider>
      </body>
    </html>
  )
}
