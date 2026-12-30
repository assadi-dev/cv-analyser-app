"use client"

import { Slider as SliderPrimitive } from "@base-ui/react/slider"
import { cn } from "@/lib/utils"

interface SliderProps extends Omit<SliderPrimitive.Root.Props<number>, "className" | "children"> {
  className?: string
  "aria-describedby"?: string
}

/** One value on a scale. The name comes from `aria-labelledby` or `aria-label`. */
export function Slider({
  className,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  "aria-describedby": describedBy,
  ...props
}: SliderProps) {
  return (
    <SliderPrimitive.Root data-slot="slider" className={cn("w-full", className)} {...props}>
      {/* The control is taller than what is drawn: a finger has 44px to grab it. */}
      <SliderPrimitive.Control className="flex h-6 w-full cursor-pointer touch-none items-center select-none doigt:h-11">
        <SliderPrimitive.Track className="h-1.5 w-full rounded-full bg-secondary">
          <SliderPrimitive.Indicator className="rounded-full bg-primary" />
          <SliderPrimitive.Thumb
            aria-label={label}
            aria-labelledby={labelledBy}
            aria-describedby={describedBy}
            className="size-5 rounded-full border-2 border-primary bg-card shadow-sm transition-shadow hover:ring-4 hover:ring-ring/20 has-focus-visible:ring-4 has-focus-visible:ring-ring/50"
          />
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}
