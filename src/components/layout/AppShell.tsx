import type { ReactNode } from "react"
import { MainNav } from "./MainNav"
import type { ShellUser } from "./UserMenu"

/** What every page of the application sits in: the top bar, then the content, in a page that scrolls. */
export function AppShell({ user, children }: { user?: ShellUser; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#contenu"
        className="sr-only rounded-[14px] bg-card font-bold text-accent-foreground shadow-md focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-3"
      >
        Aller au contenu
      </a>
      <MainNav user={user} />
      <main
        id="contenu"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-[1240px] flex-1 flex-col gap-6 px-4 pt-4 pb-24 outline-none md:px-8 md:pt-6"
      >
        {children}
      </main>
    </div>
  )
}
