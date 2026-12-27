"use client"

import { Toggle } from "@base-ui/react/toggle"
import { ChoiceGroup, type ChoiceGroupProps } from "@/components/ui/choice-group"
import { cn } from "@/lib/utils"

/** Which view of the same thing is shown. Flat: it changes what is seen, it does nothing. */
export function Segmented<TValue extends string>({ className, ...props }: ChoiceGroupProps<TValue>) {
  return <ChoiceGroup className={cn("flex w-full rounded-[14px] bg-muted p-1", className)} {...props} />
}

export function SegmentedItem({ className, ...props }: Omit<Toggle.Props<string>, "className"> & { className?: string }) {
  return (
    <Toggle
      className={cn(
        "h-9 min-w-0 flex-1 cursor-pointer rounded-[11px] px-1 text-sm font-bold max-sm:flex-auto transition-colors hover:text-accent-foreground max-sm:text-xs doigt:h-11",
        "data-pressed:bg-card data-pressed:text-accent-foreground data-pressed:shadow-sm",
        className,
      )}
      {...props}
    />
  )
}
