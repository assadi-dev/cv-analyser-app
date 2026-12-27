"use client"

import { Button as ButtonPrimitive } from "@base-ui/react/button"
import type { VariantProps } from "class-variance-authority"
import { LoaderCircle } from "lucide-react"
import { buttonVariants } from "@/components/ui/button-variants"
import { cn } from "@/lib/utils"

/**
 * The raised button, one style for every button of the app. The relief is a
 * solid shadow (`--tranche` high, `--relief` coloured) that the button covers
 * when it is pressed. In a stack, leave at least 12px between two buttons: the
 * edge sticks out below.
 */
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
