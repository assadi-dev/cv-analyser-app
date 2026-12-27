"use client"

import { useState } from "react"
import Link from "next/link"
import { Menu } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Sheet, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { FLAT_BUTTON } from "./menu-button"
import { MobileNavPanel } from "./MobileNavPanel"
import { NAV_ITEMS, isCurrentPage } from "./nav-items"

/** Below 1024px, the links live in a panel that opens from the left. The menu button hides behind the close button that takes its place. */
export function MobileNav({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" className={cn(FLAT_BUTTON, "ml-auto data-popup-open:opacity-0 lg:hidden")} />} aria-label="Ouvrir le menu">
        <Menu />
      </SheetTrigger>
      <MobileNavPanel>
        <nav aria-label="Navigation principale" className="px-2 pt-1 pb-4 md:px-5">
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isCurrentPage(pathname, href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className="flex h-12 items-center gap-3 rounded-[14px] px-3 font-semibold text-foreground hover:bg-muted aria-[current=page]:bg-secondary aria-[current=page]:text-secondary-foreground"
                >
                  <Icon className="size-5 shrink-0" aria-hidden="true" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </MobileNavPanel>
    </Sheet>
  )
}
