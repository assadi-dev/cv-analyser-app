"use client"

import { useLayoutEffect, useRef } from "react"
import { animate, useReducedMotion } from "motion/react"
import { canAnimate, DURATION, EASE } from "@/lib/motion"

/** Kept outside React: a figure drawn sixty times a second would redraw its card as often. */
export default function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  /** What is on screen: a new value counts on from there. */
  const shownRef = useRef(0)
  const isStill = useReducedMotion()

  // Before the first paint, which would show the final value.
  useLayoutEffect(() => {
    const figure = ref.current
    if (!figure) return
    const show = (current: number) => {
      shownRef.current = current
      figure.textContent = String(current === value ? value : Math.round(current))
    }
    if (isStill || !canAnimate()) return show(value)

    show(shownRef.current)
    const count = animate(shownRef.current, value, { duration: DURATION.count, ease: EASE.smooth, onUpdate: show })
    return () => count.stop()
  }, [value, isStill])

  return (
    // The final value, unseen, keeps the room: what follows does not move.
    <span
      data-value={value}
      className="inline-grid justify-items-end tabular-nums after:invisible after:[grid-area:1/1] after:content-[attr(data-value)]"
    >
      <span ref={ref} className="[grid-area:1/1]">
        {value}
      </span>
    </span>
  )
}
