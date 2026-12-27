"use client"

import { cn } from "@/lib/utils"
import { SETTINGS_NAV } from "../_lib/settings-nav.config"
import type { SettingsSectionId } from "../_types"

interface SettingsNavProps {
  active: SettingsSectionId
  onChange: (id: SettingsSectionId) => void
}

export function SettingsNav({ active, onChange }: SettingsNavProps) {
  return (
    <nav
      aria-label="Rubriques des paramètres"
      className="flex w-full shrink-0 gap-1 overflow-x-auto rounded-xl bg-card p-2 ring-1 ring-foreground/10 lg:sticky lg:top-20 lg:w-[240px] lg:flex-col"
    >
      {SETTINGS_NAV.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          aria-current={active === id ? "true" : undefined}
          onClick={() => onChange(id)}
          className={cn(
            "flex items-center gap-2.5 h-[38px] doigt:h-11 rounded-[10px] px-3 text-sm text-left transition-colors whitespace-nowrap shrink-0",
            active === id
              ? "bg-[var(--color-primary-light)] text-[var(--color-primary)] font-semibold"
              : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)]"
          )}
        >
          <Icon className="size-4 shrink-0" aria-hidden="true" />
          {label}
        </button>
      ))}
    </nav>
  )
}
