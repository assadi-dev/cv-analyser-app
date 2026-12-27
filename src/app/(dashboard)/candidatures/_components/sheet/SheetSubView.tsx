"use client"

import { useEffect, useRef, type ReactNode } from "react"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { SheetClose, SheetTitle } from "@/components/ui/sheet"

interface SheetSubViewProps {
  title: string
  subtitle: string
  onBack: () => void
  /** The view moves the focus itself. */
  keepFocus?: boolean
  children: ReactNode
}

/** One document of the candidature, in place of the sheet, with the way back. */
export function SheetSubView({ title, subtitle, onBack, keepFocus = false, children }: SheetSubViewProps) {
  const backRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!keepFocus) backRef.current?.focus()
  }, [keepFocus])

  return (
    <div className="flex min-h-full flex-col gap-5 p-5">
      <div className="flex items-center gap-3">
        <Button ref={backRef} variant="outline" size="icon-sm" aria-label="Retour à la fiche" onClick={onBack}>
          <ArrowLeft aria-hidden="true" />
        </Button>
        <div className="min-w-0 flex-1">
          <SheetTitle>{title}</SheetTitle>
          <p className="truncate text-muted-foreground">{subtitle}</p>
        </div>
        <SheetClose aria-label="Fermer la fiche" />
      </div>
      {children}
    </div>
  )
}
