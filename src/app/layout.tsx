import type { Metadata } from "next"
import { NuqsAdapter } from "nuqs/adapters/next/app"
import { MotionProvider } from "@/components/providers/MotionProvider"
import { QueryProvider } from "@/components/providers/QueryProvider"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { fontVariables } from "./fonts"
import "./globals.css"

export const metadata: Metadata = {
  title: { default: "MatchCV", template: "%s | MatchCV" },
  description: "Analysez la compatibilité de votre CV avec chaque offre d'emploi.",
}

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
