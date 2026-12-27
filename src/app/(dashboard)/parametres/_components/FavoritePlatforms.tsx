"use client"

import { Toggle } from "@base-ui/react/toggle"
import { ToggleGroup } from "@base-ui/react/toggle-group"
import { ChoiceCheck } from "@/components/ui/choice-check"
import { PLATFORMS } from "@/lib/platforms"

interface FavoritePlatformsProps {
  value: string[]
  onChange: (platforms: string[]) => void
}

/** Several can be chosen, or none. */
export function FavoritePlatforms({ value, onChange }: FavoritePlatformsProps) {
  return (
    <ToggleGroup
      multiple
      aria-label="Plateformes favorites"
      value={value}
      onValueChange={(platforms) => onChange(platforms)}
      className="flex flex-wrap gap-x-2.5 gap-y-3 pb-1"
    >
      {PLATFORMS.map((platform) => (
        <Toggle
          key={platform}
          value={platform}
          className="group/choice flex h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-contour bg-card pr-4 pl-2.5 text-[15px] font-extrabold shadow-[0_3px_0_var(--relief-doux)] transition-[translate,box-shadow,background-color] duration-100 hover:bg-muted active:translate-y-[3px] active:shadow-none data-pressed:translate-y-[3px] data-pressed:border-primary data-pressed:bg-secondary data-pressed:text-secondary-foreground data-pressed:shadow-none"
        >
          <ChoiceCheck />
          {platform}
        </Toggle>
      ))}
    </ToggleGroup>
  )
}
