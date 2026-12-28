"use client"

import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar"

import { cn } from "@/lib/utils"

/** A person's picture, or their initials when there is none or it does not load. */
export function Avatar({ src, initials, className }: { src?: string | null; initials: string; className?: string }) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      // Decorative: what holds it says whose it is.
      aria-hidden="true"
      className={cn(
        "flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-sm font-extrabold text-secondary-foreground select-none",
        className
      )}
    >
      {src && (
        // Google refuses to serve a profile picture to some referrers.
        <AvatarPrimitive.Image src={src} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
      )}
      <AvatarPrimitive.Fallback>{initials}</AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  )
}
