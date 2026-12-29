import type { Metadata } from "next"
import { APP_NAME } from "@/lib/app-name"
import { LegalDocument, type LegalSection } from "../_components/LegalDocument"
import { PUBLISHER } from "../_lib/publisher"

export const metadata: Metadata = { title: "Politique de confidentialité" }

const SECTIONS: LegalSection[] = [
  {
    title: "Qui est responsable",
    content: (
      <p>
        {PUBLISHER.name} est responsable des données que vous confiez à {APP_NAME}. Pour toute question ou demande :{" "}
        {PUBLISHER.contact}.
      </p>
    ),
  },
  {
    title: "Ce que nous gardons",
    content: (
      <ul>
        <li>
          Votre compte : adresse e-mail, nom, prénom, titre professionnel, mot de passe (seule une empreinte chiffrée est
          gardée) et, avec Google, ce que Google nous transmet : identifiant, nom, adresse e-mail et photo.
        </li>
        <li>Vos CV : les fichiers envoyés et le texte qui en est extrait.</li>
        <li>Vos analyses : l&apos;offre d&apos;emploi, une copie du texte du CV analysé, les notes et les conseils.</li>
        <li>Vos discussions avec l&apos;IA.</li>
        <li>Vos candidatures : entreprise, poste, offre, notes et contacts que vous saisissez, ainsi que votre objectif.</li>
        <li>Vos réglages, dont la clé de votre service d&apos;IA, enregistrée chiffrée.</li>
        <li>
          Des informations techniques : vos sessions de connexion (date, adresse IP, navigateur) et des journaux de
          fonctionnement, qui servent à la sécurité et à réparer les pannes.
        </li>
      </ul>
    ),
  },
  {
    title: "Pourquoi",
    content: (
      <p>
        Ces données servent à vous rendre le service que vous demandez (exécution du contrat) et à le protéger contre les
        abus (intérêt légitime). Elles ne sont pas vendues et ne servent pas à de la publicité.
      </p>
    ),
  },
  {
    title: "Ce qui part vers d'autres services",
    content: (
      <>
        <ul>
          <li>
            <strong>Le service d&apos;IA que vous choisissez</strong> reçoit le texte de votre CV, l&apos;offre d&apos;emploi
            et vos messages, à chaque analyse et à chaque discussion. Il les traite selon ses propres règles, parfois hors de
            l&apos;Union européenne : lisez-les avant de le choisir.
          </li>
          <li>
            <strong>Langfuse</strong>, sur des serveurs de l&apos;Union européenne, pour surveiller le fonctionnement de
            l&apos;IA. Il reçoit, pour chaque analyse, réponse ou résumé de discussion, le service et le modèle utilisés,
            l&apos;étape, la durée, la quantité de texte traitée, le résultat ou la cause d&apos;un échec, et un numéro
            d&apos;analyse ou de discussion. Il ne reçoit ni votre CV, ni l&apos;offre, ni vos messages, ni votre clé, ni
            votre identité.
          </li>
          <li>
            <strong>Google</strong>, si vous vous connectez avec Google, et pour l&apos;envoi de nos e-mails (confirmation,
            mot de passe, alertes).
          </li>
          <li>
            <strong>Votre navigateur</strong>, si vous dictez un message : selon le navigateur, le son est envoyé à son
            éditeur pour être transcrit.
          </li>
          <li>
            <strong>Notre hébergeur</strong>, {PUBLISHER.host}, sur les serveurs duquel les données sont stockées.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "Combien de temps",
    content: (
      <ul>
        <li>Vos données sont gardées tant que votre compte existe, ou jusqu&apos;à ce que vous les supprimiez.</li>
        <li>
          Une session de connexion expire au plus tard 30 jours après sa dernière utilisation.
        </li>
        <li>Les journaux techniques sont remplacés au fur et à mesure : seuls les plus récents sont conservés.</li>
        <li>Les mesures de fonctionnement de l&apos;IA envoyées à Langfuse sont effacées au bout de 30 jours.</li>
      </ul>
    ),
  },
  {
    title: "Effacer vos données",
    content: (
      <ul>
        <li>Vos CV, discussions et candidatures se suppriment un par un dans l&apos;application.</li>
        <li>
          Supprimer un CV efface son fichier, mais pas la copie de son texte gardée dans les analyses déjà faites.
        </li>
        <li>
          Pour tout effacer, y compris ces copies : Paramètres, rubrique Compte, « Supprimer le compte ». La suppression est
          immédiate et définitive.
        </li>
      </ul>
    ),
  },
  {
    title: "Vos droits",
    content: (
      <p>
        Vous pouvez demander à consulter, corriger, récupérer ou effacer vos données, et vous opposer à leur traitement ou le
        limiter, en écrivant à {PUBLISHER.contact}. Si la réponse ne vous convient pas, vous pouvez saisir la CNIL
        (cnil.fr).
      </p>
    ),
  },
  {
    title: "Cookies et stockage dans le navigateur",
    content: (
      <p>
        {APP_NAME} n&apos;utilise ni publicité ni mesure d&apos;audience. Les cookies servent uniquement à vous garder
        connecté, et quelques préférences sont enregistrées dans votre navigateur. Ils sont nécessaires au fonctionnement, et
        ne demandent donc pas votre accord.
      </p>
    ),
  },
]

export default function PrivacyPage() {
  return <LegalDocument title="Politique de confidentialité" sections={SECTIONS} />
}
