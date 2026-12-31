"use client"

import { useState } from "react"
import { RotateCcw, ServerOff } from "lucide-react"
import { PageHeader } from "@/components/layout/PageHeader"
import { PageMessage } from "@/components/layout/PageMessage"
import LoadingSwap from "@/components/motion/LoadingSwap"
import { Button } from "@/components/ui/Button"
import { useParametresSection } from "../_hooks/useParametresSection"
import { useProfil } from "@/hooks/useProfil"
import type { UnsavedSections } from "../_types"
import { SettingsNav } from "./SettingsNav"
import { SettingsSections } from "./SettingsSections"
import { SettingsSkeleton } from "./SettingsSkeleton"

export function ParametresClient({ allowLocal }: { allowLocal: boolean }) {
  const { section, setSection } = useParametresSection()
  const { profil, isError, refetch } = useProfil()
  const [unsaved, setUnsaved] = useState<UnsavedSections>({})

  function retry() {
    // The button goes away with the message.
    document.getElementById("contenu")?.focus()
    void refetch()
  }

  return (
    <>
      <PageHeader title="Paramètres" />
      <div className="grid items-start gap-5 *:min-w-0 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-8">
        <SettingsNav current={section} onChange={(next) => void setSection(next)} unsaved={unsaved} />
        <LoadingSwap isLoading={!profil && !isError} skeleton={<SettingsSkeleton />} className="arrive rang-2">
          {profil ? (
            <SettingsSections section={section} profil={profil} allowLocal={allowLocal} onUnsavedChange={setUnsaved} />
          ) : isError ? (
            <PageMessage
              alert
              heading="h2"
              className="mt-0 max-w-none md:mt-0"
              icon={ServerOff}
              title="Vos paramètres ne se chargent pas"
              actions={
                <Button size="lg" onClick={retry}>
                  <RotateCcw aria-hidden="true" />
                  Réessayer
                </Button>
              }
            >
              Le serveur n&apos;a pas répondu. Vos réglages restent enregistrés.
            </PageMessage>
          ) : null}
        </LoadingSwap>
      </div>
    </>
  )
}
