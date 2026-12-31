import { cn } from "@/lib/utils"
import { SETTINGS_SECTIONS } from "../_lib/sections"
import type { SettingsSectionId, UnsavedSections } from "../_types"

interface SettingsNavProps {
  current: SettingsSectionId
  onChange: (section: SettingsSectionId) => void
  unsaved: UnsavedSections
}

/** A column on a wide screen; under it, tabs that wrap onto a second line rather than squeeze. */
export function SettingsNav({ current, onChange, unsaved }: SettingsNavProps) {
  return (
    <nav
      aria-label="Rubriques des paramètres"
      className="arrive rang-1 flex flex-wrap gap-1 rounded-[18px] bg-secondary p-1 lg:sticky lg:top-20 lg:flex-col"
    >
      {SETTINGS_SECTIONS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          aria-current={id === current ? "true" : undefined}
          onClick={() => id !== current && onChange(id)}
          className={cn(
            "flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2.5 rounded-[14px] px-2.5 font-bold whitespace-nowrap text-neutral-text transition-colors -outline-offset-2 hover:bg-card/70 max-lg:grow max-[380px]:px-1.5 max-[380px]:text-sm sm:px-3.5 lg:w-full lg:justify-start",
            "aria-[current=true]:bg-card aria-[current=true]:text-secondary-foreground aria-[current=true]:shadow-sm",
          )}
        >
          <Icon className="size-4.5 shrink-0 max-md:hidden" aria-hidden="true" />
          {label}
          {unsaved[id] && (
            <span className="size-2 shrink-0 rounded-full bg-primary lg:ml-auto">
              <span className="sr-only">, modifications non enregistrées</span>
            </span>
          )}
        </button>
      ))}
    </nav>
  )
}
