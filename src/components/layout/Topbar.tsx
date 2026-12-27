"use client"

import { usePathname } from "next/navigation"
import { UserMenu, type UserMenuProps } from "./UserMenu"

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  "/analyser": { title: "Analyser votre CV", subtitle: "Comparez votre CV avec une offre et obtenez votre score IA" },
  "/dashboard": { title: "Dashboard", subtitle: "Suivi de ta recherche d'emploi" },
  "/candidatures": { title: "Mes Candidatures", subtitle: "Retrouve toutes tes candidatures et leur statut" },
  "/parametres": { title: "Paramètres", subtitle: "Configurez votre expérience MatchCV" },
}

export function Topbar({ user }: UserMenuProps) {
  const pathname = usePathname()
  const page = PAGE_TITLES[pathname] ?? { title: "MatchCV", subtitle: "" }

  return (
    <header
      className="flex items-center px-8 shrink-0 border-b"
      style={{
        height: "var(--spacing-topbar)",
        background: "var(--color-surface)",
        borderColor: "var(--color-border)",
      }}
    >
      {/* Page title */}
      <div className="flex flex-col gap-0.5">
        <h1 className="text-[22px] font-extrabold" style={{ color: "var(--color-text-primary)" }}>
          {page.title}
        </h1>
        {page.subtitle && (
          <p className="text-[13px]" style={{ color: "var(--color-text-muted)" }}>
            {page.subtitle}
          </p>
        )}
      </div>

      <div className="flex-1" />

      <UserMenu user={user} />
    </header>
  )
}
