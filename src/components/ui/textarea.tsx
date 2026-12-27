import * as React from "react"

import { fieldSurface } from "@/components/ui/field-surface"
import { cn } from "@/lib/utils"

/** A native element: Base UI has no textarea of its own. */
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(fieldSurface, "flex min-h-16 w-full px-3.5 py-2.5", className)}
      {...props}
    />
  )
}

export { Textarea }
