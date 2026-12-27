import type { Metadata } from "next"
import { ParametresClient } from "./_components/ParametresClient"

export const metadata: Metadata = { title: "Paramètres" }

/** In production, "localhost" is the server, not the user's computer: no Ollama there. */
export default function ParametresPage() {
  return <ParametresClient allowLocal={process.env.NODE_ENV !== "production"} />
}
