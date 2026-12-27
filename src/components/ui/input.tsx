"use client"

import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { fieldSurface } from "@/components/ui/field-surface"
import { cn } from "@/lib/utils"

function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      data-slot="input"
      className={cn(
        fieldSurface,
        "h-11 w-full min-w-0 px-3.5 file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export { Input }
