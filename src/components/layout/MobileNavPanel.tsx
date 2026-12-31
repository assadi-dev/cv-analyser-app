"use client"

import type { ReactNode } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { Menu, X } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { SheetBackdrop, SheetTitle } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { Logo } from "./Logo"
import { FLAT_BUTTON } from "./menu-button"

/**
 * The panel slides in from the left. Its close button stays on the other side of
 * the screen, exactly over the menu button of the top bar: one button that opens,
 * then closes. The popup itself does not move, or it would carry the button along.
 * It only hides at the end, which leaves the panel time to leave.
 */
export function MobileNavPanel({ children }: { children: ReactNode }) {
  return (
    <Dialog.Portal>
      <SheetBackdrop />
      <Dialog.Popup
        data-slot="mobile-nav"
        className="group/nav fixed inset-y-0 left-0 z-50 w-3/4 max-w-xs outline-none transition-[visibility] duration-moyen data-closed:pointer-events-none data-ending-style:invisible data-ending-style:duration-bref"
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        {/* Same place as in MainNav: h-17 bar, px-4 then md:px-8. */}
        <Dialog.Close
          render={<Button variant="ghost" size="icon" className={cn(FLAT_BUTTON, "fixed top-3 right-4 z-10 md:right-8")} />}
          aria-label="Fermer le menu"
        >
          <span aria-hidden="true" className="grid *:col-start-1 *:row-start-1 *:transition-[rotate,opacity] *:duration-moyen">
            <Menu className="rotate-90 opacity-0 group-data-ending-style/nav:rotate-0 group-data-ending-style/nav:opacity-100 group-data-starting-style/nav:rotate-0 group-data-starting-style/nav:opacity-100" />
            <X className="group-data-ending-style/nav:-rotate-90 group-data-ending-style/nav:opacity-0 group-data-starting-style/nav:-rotate-90 group-data-starting-style/nav:opacity-0" />
          </span>
        </Dialog.Close>
        <div className="flex h-dvh flex-col overflow-y-auto border-r bg-popover text-popover-foreground shadow-lg transition-transform duration-moyen ease-douce group-data-ending-style/nav:-translate-x-full group-data-ending-style/nav:duration-bref group-data-ending-style/nav:ease-in group-data-starting-style/nav:-translate-x-full">
          <div className="flex h-17 shrink-0 items-center px-4 md:px-8">
            <Logo />
          </div>
          {children}
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  )
}
