"use client"

import { useState } from "react"
import Link from "next/link"
import { Menu } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Logo } from "./Logo"
import { NAV_ITEMS, isCurrentPage } from "./nav-items"

/** Below 1024px, the links live in a panel that opens from the left. */
export function MobileNav({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" className="lg:hidden" />} aria-label="Ouvrir le menu">
        <Menu />
      </SheetTrigger>
      <SheetContent side="left" className="w-3/4 max-w-xs">
        <div className="flex items-center justify-between p-4">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <Logo />
          <SheetClose aria-label="Fermer le menu" />
        </div>
        <nav aria-label="Navigation principale" className="px-2">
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
      </SheetContent>
    </Sheet>
  )
}
