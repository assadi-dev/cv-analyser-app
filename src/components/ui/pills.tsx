"use client"

import { Toggle } from "@base-ui/react/toggle"
import { ChoiceGroup, type ChoiceGroupProps } from "@/components/ui/choice-group"
import { cn } from "@/lib/utils"

/** A choice of one among a few short words, as raised pills: the chosen one stays down. */
export function Pills<TValue extends string>({ className, ...props }: ChoiceGroupProps<TValue>) {
  return <ChoiceGroup className={cn("flex w-full gap-2 max-sm:grid max-sm:grid-cols-2 max-sm:gap-y-3", className)} {...props} />
}

export function Pill({ className, ...props }: Omit<Toggle.Props<string>, "className"> & { className?: string }) {
  return (
    <Toggle
      className={cn(
        "h-11 flex-1 cursor-pointer rounded-[15px] border-2 border-contour bg-card px-2 text-[15px] font-extrabold shadow-[0_3px_0_var(--relief-doux)] transition-[translate,box-shadow,background-color] duration-appui",
        "hover:bg-muted active:translate-y-[3px] active:shadow-none",
        "data-pressed:translate-y-[3px] data-pressed:border-primary data-pressed:bg-secondary data-pressed:text-secondary-foreground data-pressed:shadow-none",
        className,
      )}
      {...props}
    />
  )
}
