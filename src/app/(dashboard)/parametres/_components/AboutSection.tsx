import { LegalLinks } from "@/components/layout/LegalLinks"
import { APP_NAME } from "@/lib/app-name"
import { APP_VERSION } from "@/lib/version"
import { SettingsCard } from "./SettingsCard"

export function AboutSection() {
  return (
    <SettingsCard
      title="À propos"
      description={`${APP_NAME} compare votre CV à une offre d'emploi et suit vos candidatures.`}
    >
      <dl className="flex justify-between gap-4 pb-1">
        <dt className="font-bold">Version</dt>
        <dd className="text-muted-foreground tabular-nums">{APP_VERSION}</dd>
      </dl>
      <LegalLinks />
    </SettingsCard>
  )
}
