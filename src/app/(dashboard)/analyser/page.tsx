import type { Metadata } from "next"
import { AnalyserClient } from "./_components/AnalyserClient"

export const metadata: Metadata = { title: "Analyser" }

export default function AnalyserPage() {
  return <AnalyserClient />
}
