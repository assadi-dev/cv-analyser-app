"use client"

import { Pill, Pills } from "@/components/ui/pills"
import type { User } from "@/types"
import { useUpdateAnalysisSettings } from "../_hooks/useUpdateAnalysisSettings"
import { SettingRow } from "./SettingRow"
import { SettingsCard } from "./SettingsCard"

/** Saved as soon as they are chosen. */
export function AnalysisSettingsCard({ profil }: { profil: User }) {
  const { mutate: update } = useUpdateAnalysisSettings(profil)

  return (
    <SettingsCard title="Vos analyses">
      <div className="divide-y">
        <SettingRow title="Langue" titleId="setting-language" help="Celle des résultats et des conseils">
          <Pills<User["preferred_language"]>
            aria-labelledby="setting-language"
            value={profil.preferred_language}
            onValueChange={(preferred_language) => update({ preferred_language })}
            className="sm:w-auto"
          >
            <Pill value="fr" className="px-4">Français</Pill>
            <Pill value="en" className="px-4">Anglais</Pill>
          </Pills>
        </SettingRow>
        <SettingRow title="Conseils" titleId="setting-detail" help="Courts, ou avec des explications">
          <Pills<User["recommendation_detail"]>
            aria-labelledby="setting-detail"
            value={profil.recommendation_detail}
            onValueChange={(recommendation_detail) => update({ recommendation_detail })}
            className="sm:w-auto"
          >
            <Pill value="concise" className="px-4">Courts</Pill>
            <Pill value="detailed" className="px-4">Détaillés</Pill>
          </Pills>
        </SettingRow>
      </div>
    </SettingsCard>
  )
}
