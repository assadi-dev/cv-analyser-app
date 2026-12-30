import type { Metadata } from "next"
import Link from "next/link"
import { APP_NAME } from "@/lib/app-name"
import { LegalDocument, type LegalSection } from "../_components/LegalDocument"
import { PUBLISHER } from "../_lib/publisher"

export const metadata: Metadata = { title: "Conditions d'utilisation" }

const SECTIONS: LegalSection[] = [
  {
    title: "Le service",
    content: (
      <>
        <p>
          {APP_NAME} compare un CV à une offre d&apos;emploi, propose des améliorations, permet d&apos;en discuter avec une
          intelligence artificielle et de suivre ses candidatures.
        </p>
        <p>Le service est édité par {PUBLISHER.name} ({PUBLISHER.contact}) et hébergé par {PUBLISHER.host}.</p>
        <p>Il est gratuit. Le service d&apos;IA que vous choisissez peut, lui, vous être facturé par son fournisseur.</p>
      </>
    ),
  },
  {
    title: "Votre compte",
    content: (
      <ul>
        <li>Vous devez avoir au moins 15 ans.</li>
        <li>Vous créez un compte avec une adresse e-mail et un mot de passe, ou avec Google.</li>
        <li>Une adresse e-mail doit être confirmée dans les 7 jours, sans quoi le compte est mis en pause.</li>
        <li>Gardez votre mot de passe pour vous : ce qui est fait depuis votre compte est fait en votre nom.</li>
      </ul>
    ),
  },
  {
    title: "Votre service d'IA",
    content: (
      <p>
        Les analyses et les discussions passent par le service d&apos;IA que vous réglez dans les paramètres, avec votre
        propre clé. Vous respectez ses conditions et vous payez ce qu&apos;il vous facture.
      </p>
    ),
  },
  {
    title: "Ce que vous pouvez attendre des résultats",
    content: (
      <p>
        Les notes, les mots manquants et les conseils sont produits automatiquement et peuvent être faux ou incomplets. Ils
        ne garantissent ni un entretien ni une embauche. Relisez avant de vous en servir, et n&apos;ajoutez à votre CV que
        ce qui est vrai.
      </p>
    ),
  },
  {
    title: "Vos contenus",
    content: (
      <>
        <p>
          Vos CV, offres, notes et discussions restent à vous. Ils ne servent qu&apos;à vous rendre le service : ils ne sont
          ni vendus ni utilisés pour de la publicité.
        </p>
        <p>
          Quand vous notez les coordonnées d&apos;une autre personne, comme un recruteur, limitez-vous à ce qui sert à votre
          candidature.
        </p>
      </>
    ),
  },
  {
    title: "Ce qui est interdit",
    content: (
      <ul>
        <li>Envoyer des contenus illégaux, ou le CV d&apos;une personne sans son accord.</li>
        <li>Tenter d&apos;accéder au compte ou aux données d&apos;une autre personne.</li>
        <li>Perturber le service, contourner ses limites ou l&apos;utiliser de façon automatisée et massive.</li>
      </ul>
    ),
  },
  {
    title: "Disponibilité et fin du service",
    content: (
      <>
        <p>
          Le service est fourni tel qu&apos;il est, sans garantie de disponibilité permanente. Gardez une copie de vos CV. Il
          peut évoluer ou s&apos;arrêter ; en cas d&apos;arrêt, nous vous préviendrons par e-mail quand c&apos;est possible.
        </p>
        <p>
          Vous pouvez supprimer votre compte à tout moment, dans Paramètres, rubrique Compte. Un compte qui ne respecte pas
          ces conditions peut être suspendu ou supprimé.
        </p>
      </>
    ),
  },
  {
    title: "Modifications et droit applicable",
    content: (
      <>
        <p>Ces conditions peuvent changer. La date en haut de la page indique la version en cours.</p>
        <p>
          Le droit français s&apos;applique. La façon dont vos données sont traitées est décrite dans la{" "}
          <Link href="/confidentialite" className="font-semibold underline">politique de confidentialité</Link>.
        </p>
      </>
    ),
  },
]

export default function TermsPage() {
  return <LegalDocument title="Conditions d'utilisation" sections={SECTIONS} />
}
