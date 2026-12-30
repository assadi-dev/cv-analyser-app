import type { CSSProperties, ReactNode } from "react"
import type { VariantProps } from "class-variance-authority"
import { buttonVariants } from "@/components/ui/button-variants"
import { cn } from "@/lib/utils"

interface ReliefFaceProps extends VariantProps<typeof buttonVariants> {
  /** From 0 to 1: how far down it is. */
  pressed?: number
  className?: string
  style?: CSSProperties
  anchor?: string
  children: ReactNode
}

/** The look of a button, for the film: nothing to click, and pressed by the time. */
export function ReliefFace({ variant, size, pressed = 0, className, style, anchor, children }: ReliefFaceProps) {
  return (
    <span
      data-anchor={anchor}
      className={cn(buttonVariants({ variant, size }), "transition-none", className)}
      style={{
        translate: `0 calc(var(--tranche) * ${pressed})`,
        boxShadow: `0 calc(var(--tranche) * ${1 - pressed}) 0 var(--relief)`,
        ...style,
      }}
    >
      {children}
    </span>
  )
}
