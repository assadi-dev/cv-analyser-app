"use client"

import { Switch } from "@/components/ui/switch"
import { useCandidatureSettingsStore } from "@/store/candidatureSettings.store"
import { FavoritePlatforms } from "./FavoritePlatforms"
import { SettingsCard } from "./SettingsCard"

export function ApplicationsSection() {
  const { favoritePlatforms, setFavoritePlatforms, isSoundOn, setSoundOn } = useCandidatureSettingsStore()

  return (
    <>
      <SettingsCard title="Plateformes favorites" description="Elles apparaissent en premier quand vous ajoutez une candidature.">
        <FavoritePlatforms value={favoritePlatforms} onChange={setFavoritePlatforms} />
      </SettingsCard>
      <SettingsCard title="Tableau">
        <label className="flex cursor-pointer items-center justify-between gap-6 pb-1">
          <span className="flex flex-col">
            <span id="setting-sound" className="font-bold">Son de réussite</span>
            <span id="setting-sound-help" className="text-sm text-muted-foreground">
              Un son court quand une candidature passe à Acceptée
            </span>
          </span>
          <Switch
            aria-labelledby="setting-sound"
            aria-describedby="setting-sound-help"
            checked={isSoundOn}
            onCheckedChange={setSoundOn}
          />
        </label>
      </SettingsCard>
    </>
  )
}
