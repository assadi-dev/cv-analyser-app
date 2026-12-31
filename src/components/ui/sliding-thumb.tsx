"use client"

import { useLayoutEffect, useRef } from "react"
import { cn } from "@/lib/utils"

/**
 * The background of the chosen item of a group, which slides to the next one.
 * The group is `relative isolate group/thumb`. Until the thumb is in place,
 * `data-thumb` is missing from the group and the item draws its own background.
 */
export default function SlidingThumb({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const thumb = ref.current
    const group = thumb?.parentElement
    const chosen = group?.querySelector<HTMLElement>("[data-pressed]")
    if (!thumb || !group || !chosen) return

    const place = () => {
      // Laid out nowhere: hidden, or not in a browser.
      if (!chosen.offsetWidth) return
      thumb.style.width = `${chosen.offsetWidth}px`
      thumb.style.height = `${chosen.offsetHeight}px`
      thumb.style.translate = `${chosen.offsetLeft}px ${chosen.offsetTop}px`
      group.dataset.thumb = ""
    }
    place()
    // The font arrives, the screen turns.
    const observer = new ResizeObserver(place)
    observer.observe(chosen)
    observer.observe(group)
    return () => observer.disconnect()
  }, [value])

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute top-0 left-0 -z-10 opacity-0 group-data-thumb/thumb:opacity-100",
        "group-data-thumb/thumb:transition-[translate,width,height] duration-moyen ease-douce",
        className,
      )}
    />
  )
}
