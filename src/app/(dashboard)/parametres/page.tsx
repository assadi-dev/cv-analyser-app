import type { Metadata } from "next"
import { APP_NAME } from "@/lib/app-name"
import { APP_VERSION } from "@/lib/version"
import { ParametresClient } from "./_components/ParametresClient"

export const metadata: Metadata = { title: "Paramètres" }

/** In production, "localhost" is the server, not the user's computer: no Ollama there. */
export default function ParametresPage() {
  return (
    <>
      <ParametresClient allowLocal={process.env.NODE_ENV !== "production"} />
      <p className="text-muted-foreground mt-6 text-center text-xs">
        {APP_NAME} {APP_VERSION}
      </p>
    </>
  )
}
