import type { Metadata } from "next"
import { CandidaturesClient } from "./_components/CandidaturesClient"

export const metadata: Metadata = { title: "Candidatures" }

export default function CandidaturesPage() {
  return <CandidaturesClient />
}
