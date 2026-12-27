import type { Metadata } from "next"
import { ParametresClient } from "./_components/ParametresClient"

export const metadata: Metadata = { title: "Paramètres" }

export default function ParametresPage() {
  return <ParametresClient />
}
