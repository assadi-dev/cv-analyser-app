import type { Metadata } from "next"
import Link from "next/link"
import { APP_NAME } from "@/lib/app-name"
import { LegalDocument, type LegalSection } from "../_components/LegalDocument"
import { PUBLISHER } from "../_lib/publisher"

export const metadata: Metadata = { title: "Mentions légales" }

const SECTIONS: LegalSection[] = [
  {
    title: "Éditeur",
    content: (
      <>
        <p>
          {APP_NAME} est édité par {PUBLISHER.name}, un particulier, à titre non professionnel.
        </p>
        <p>Directeur de la publication : {PUBLISHER.name}.</p>
        <p>
          Contact :{" "}
          <a href={`mailto:${PUBLISHER.contact}`} className="font-semibold underline">{PUBLISHER.contact}</a>
        </p>
      </>
    ),
  },
  {
    title: "Hébergeur",
    content: (
      <>
        <p>{PUBLISHER.host}.</p>
        <p>Téléphone : {PUBLISHER.hostPhone}.</p>
      </>
    ),
  },
  {
    title: "Conditions et données personnelles",
    content: (
      <p>
        L&apos;usage du service est décrit dans les{" "}
        <Link href="/conditions" className="font-semibold underline">conditions d&apos;utilisation</Link>, et le traitement
        de vos données dans la{" "}
        <Link href="/confidentialite" className="font-semibold underline">politique de confidentialité</Link>.
      </p>
    ),
  },
]

export default function LegalNoticePage() {
  return <LegalDocument title="Mentions légales" sections={SECTIONS} updatedAt="30 décembre 2026" />
}
