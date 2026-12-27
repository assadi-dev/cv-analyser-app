"use client"

import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { LoaderCircle } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * The raised button, one style for every button of the app. The relief is a
 * solid shadow (`--tranche` high, `--relief` coloured) that the button covers
 * when it is pressed. In a stack, leave at least 12px between two buttons: the
 * edge sticks out below.
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center font-extrabold whitespace-nowrap shadow-[0_var(--tranche)_0_var(--relief)] transition-[translate,box-shadow,background-color] duration-100 select-none active:translate-y-(--tranche) active:shadow-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground [--relief:var(--relief-fort)] hover:bg-primary-hover",
        outline: "border-2 border-contour bg-card text-accent-foreground [--relief:var(--relief-doux)] hover:bg-muted",
        secondary: "bg-secondary text-secondary-foreground [--relief:var(--relief-doux)] hover:bg-contour",
        ghost: "border-2 border-contour bg-card text-accent-foreground [--relief:var(--relief-doux)] hover:bg-muted",
        danger:
          "border-2 border-(--contour-danger) bg-danger-light text-danger-text [--relief:var(--relief-danger)] hover:bg-(--contour-danger)",
      },
      // `doigt:` = phone, tablet or touch screen: nothing under 44px there.
      size: {
        sm: "h-10 gap-1.5 rounded-[14px] px-3.5 text-sm [--tranche:3px] doigt:h-11 [&_svg:not([class*='size-'])]:size-4",
        md: "h-11 gap-2 rounded-[15px] px-4 text-[15px] [--tranche:4px] [&_svg:not([class*='size-'])]:size-4.5",
        lg: "h-13 gap-2.5 rounded-[18px] px-5 text-[17px] [--tranche:5px] [&_svg:not([class*='size-'])]:size-5.5",
        icon: "size-11 rounded-[15px] [--tranche:4px] [&_svg:not([class*='size-'])]:size-5",
        // Small enough to sit inside a field: only its touch zone grows.
        "icon-xs": "zone-tactile relative size-8 rounded-[11px] [--tranche:2px] [&_svg:not([class*='size-'])]:size-4",
        "icon-sm": "size-10 rounded-[14px] [--tranche:3px] doigt:size-11 [&_svg:not([class*='size-'])]:size-4.5",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
)

type ButtonProps = Omit<ButtonPrimitive.Props, "className"> &
  VariantProps<typeof buttonVariants> & {
    className?: string
    /** Shows a spinner and disables the button, whatever `disabled` says. */
    loading?: boolean
  }

export function Button({ className, variant, size, loading = false, disabled, children, ...props }: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <LoaderCircle className="animate-spin" aria-hidden="true" />}
      {children}
    </ButtonPrimitive>
  )
}
