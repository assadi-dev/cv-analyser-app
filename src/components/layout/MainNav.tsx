"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useScrolled } from "@/hooks/useScrolled"
import { cn } from "@/lib/utils"
import { Logo } from "./Logo"
import { MobileNav } from "./MobileNav"
import { NAV_ITEMS, isCurrentPage } from "./nav-items"
import { UserMenu, type ShellUser } from "./UserMenu"

/** The bar at the top of every page. It stays in view, and gets a background once the page scrolls under it. */
export function MainNav({ user }: { user?: ShellUser }) {
  const pathname = usePathname()
  const scrolled = useScrolled()

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-17 items-center gap-2 px-4 md:px-[max(2rem,calc((100%-1240px)/2+2rem))] lg:gap-8",
        "before:absolute before:inset-0 before:-z-10 before:border-b before:bg-card before:transition-transform before:duration-320 before:ease-out",
        !scrolled && "before:-translate-y-[calc(100%+2px)]"
      )}
    >
      <Logo className={cn("origin-left transition-transform duration-320 ease-out", scrolled && "scale-94")} />
      <nav aria-label="Navigation principale" className="hidden lg:block">
        <ul className="flex gap-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrentPage(pathname, href) ? "page" : undefined}
                className="flex h-10 items-center gap-2 rounded-[14px] px-3.5 text-[15px] font-semibold text-foreground transition-colors hover:bg-muted aria-[current=page]:bg-secondary aria-[current=page]:text-secondary-foreground doigt:h-11"
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="ml-auto flex items-center gap-2">
        {user && <UserMenu user={user} />}
        <MobileNav pathname={pathname} signedIn={Boolean(user)} />
      </div>
    </header>
  )
}
