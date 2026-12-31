"use client"

import { Dialog as SheetPrimitive } from "@base-ui/react/dialog"
import { X } from "lucide-react"

import { Button } from "@/components/ui/Button"
import { cn } from "@/lib/utils"

const Sheet = SheetPrimitive.Root

function SheetTrigger(props: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

/** Only for a panel that builds its own popup: SheetContent brings it. */
function SheetBackdrop() {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-backdrop"
      className="fixed inset-0 z-50 bg-foreground/20 backdrop-blur-xs transition-opacity duration-moyen data-closed:pointer-events-none data-ending-style:opacity-0 data-ending-style:duration-bref data-starting-style:opacity-0"
    />
  )
}

/** The panel that opens on the right: the sheet of an application. */
function SheetContent({ className, ...props }: SheetPrimitive.Popup.Props) {
  return (
    <SheetPrimitive.Portal>
      <SheetBackdrop />
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex h-dvh flex-col overflow-y-auto border-l bg-popover text-popover-foreground shadow-lg outline-none transition-transform duration-moyen ease-douce data-closed:pointer-events-none data-ending-style:translate-x-full data-ending-style:duration-bref data-ending-style:ease-in data-starting-style:translate-x-full",
          className
        )}
        {...props}
      />
    </SheetPrimitive.Portal>
  )
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return <SheetPrimitive.Title data-slot="sheet-title" className={cn("text-2xl leading-tight font-bold", className)} {...props} />
}

/** Every sheet has one: a touch screen reader has no Escape key. */
function SheetClose({ "aria-label": label = "Fermer", ...props }: SheetPrimitive.Close.Props) {
  return (
    <SheetPrimitive.Close data-slot="sheet-close" render={<Button variant="ghost" size="icon" />} aria-label={label} {...props}>
      <X />
    </SheetPrimitive.Close>
  )
}

export { Sheet, SheetTrigger, SheetBackdrop, SheetContent, SheetTitle, SheetClose }
