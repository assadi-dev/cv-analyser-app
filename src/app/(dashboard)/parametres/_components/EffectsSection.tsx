"use client"

import { Volume2 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/useToast"
import { logError } from "@/lib/logger"
import { useCandidatureSettingsStore } from "@/store/candidatureSettings.store"
import { playSuccessSound } from "../../candidatures/_lib/celebration"
import { SettingRow } from "./SettingRow"
import { SettingsCard } from "./SettingsCard"

export function EffectsSection() {
  const { isSoundOn, setSoundOn } = useCandidatureSettingsStore()
  const toast = useToast()

  function listen() {
    playSuccessSound().catch((error: unknown) => {
      logError(error, "EffectsSection")
      toast.error("Le son ne se lance pas", "Réessayez dans un instant.")
    })
  }

  return (
    <SettingsCard title="Effets">
      <SettingRow
        title="Son de réussite"
        titleId="setting-sound"
        help="Un son court quand une candidature passe à Acceptée"
        helpId="setting-sound-help"
      >
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={listen}>
            <Volume2 aria-hidden="true" />
            Écouter
          </Button>
          <Switch
            aria-labelledby="setting-sound"
            aria-describedby="setting-sound-help"
            checked={isSoundOn}
            onCheckedChange={setSoundOn}
          />
        </div>
      </SettingRow>
    </SettingsCard>
  )
}
