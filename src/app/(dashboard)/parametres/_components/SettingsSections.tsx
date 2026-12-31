"use client"

import { useEffect } from "react"
import ViewSwitch from "@/components/motion/ViewSwitch"
import type { User } from "@/types"
import { useAiSettings } from "@/hooks/useAiSettings"
import { useProfilForm } from "../_hooks/useProfilForm"
import type { SettingsSectionId, UnsavedSections } from "../_types"
import { AboutSection } from "./AboutSection"
import { AccountSection } from "./AccountSection"
import { AnalysisSettingsCard } from "./AnalysisSettingsCard"
import { CvsSection } from "./cv/CvsSection"
import { EffectsSection } from "./EffectsSection"
import { AiServiceSettingsForm } from "./forms/AiServiceSettingsForm"
import { ProfilForm } from "./forms/ProfilForm"
import { JobBoardsCard } from "./job-boards/JobBoardsCard"

interface SettingsSectionsProps {
  section: SettingsSectionId
  profil: User
  allowLocal: boolean
  onUnsavedChange: (unsaved: UnsavedSections) => void
}

/** The section shown. The two forms live here, above it: changing section keeps what is typed. */
export function SettingsSections({ section, profil, allowLocal, onUnsavedChange }: SettingsSectionsProps) {
  const profilForm = useProfilForm(profil)
  const aiSettings = useAiSettings(profil)

  useEffect(() => {
    onUnsavedChange({ profile: profilForm.isDirty, ai: aiSettings.isDirty })
  }, [onUnsavedChange, profilForm.isDirty, aiSettings.isDirty])

  function renderSection() {
    switch (section) {
      case "profile":
        return <ProfilForm state={profilForm} />
      case "cvs":
        return <CvsSection />
      case "ai":
        return (
          <>
            <AiServiceSettingsForm state={aiSettings} allowLocal={allowLocal} />
            <AnalysisSettingsCard profil={profil} />
          </>
        )
      case "applications":
        return <JobBoardsCard />
      case "effects":
        return <EffectsSection />
      case "account":
        return <AccountSection email={profil.email} canChangeEmail={profil.auth_provider === "email"} />
      case "about":
        return <AboutSection />
    }
  }

  return (
    <ViewSwitch view={section} className="flex flex-col gap-5">
      {renderSection()}
    </ViewSwitch>
  )
}
