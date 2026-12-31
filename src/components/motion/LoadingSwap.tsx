"use client"

import { useLayoutEffect, useRef, useState, type AnimationEvent, type ReactNode } from "react"
import { canAnimate } from "@/lib/motion"
import { cn } from "@/lib/utils"

interface LoadingSwapProps {
  isLoading: boolean
  skeleton: ReactNode
  children: ReactNode
  className?: string
}

/** Longer than any arrival: it is over before it starts. */
const ALREADY_ARRIVED = "-1s"

/** How far the skeleton is in its own arrival, as a delay for what replaces it. */
function readArrival(cover: HTMLElement): string {
  const arrival = cover.getAnimations({ subtree: true }).find((animation) => "animationName" in animation && animation.animationName === "arrive")
  return arrival ? `${-Number(arrival.currentTime ?? 0)}ms` : ALREADY_ARRIVED
}

/**
 * The content takes the place of its skeleton without a jump: it is there at
 * once, under the skeleton that fades. What had arrived does not arrive again,
 * and what was arriving goes on from where it was.
 */
export default function LoadingSwap({ isLoading, skeleton, children, className }: LoadingSwapProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const coverRef = useRef<HTMLDivElement>(null)
  const [isCovered, setIsCovered] = useState(isLoading)
  if (isLoading && !isCovered) setIsCovered(true)
  if (!isLoading && isCovered && !canAnimate()) setIsCovered(false)

  // Before the first paint of the content.
  useLayoutEffect(() => {
    const cover = coverRef.current
    if (isLoading || !cover || !canAnimate()) return
    const advance = readArrival(cover)
    for (const block of rootRef.current?.querySelectorAll<HTMLElement>(".arrive") ?? []) {
      if (!cover.contains(block)) block.style.setProperty("--avance", advance)
    }
  }, [isLoading])

  function handleAnimationEnd(event: AnimationEvent) {
    // Those of the skeleton's own parts come up here too.
    if (!isLoading && event.target === event.currentTarget) setIsCovered(false)
  }

  return (
    <div ref={rootRef} className={cn("relative empty:hidden", className)}>
      {!isLoading && children}
      {isCovered && (
        <div
          ref={coverRef}
          inert={!isLoading}
          className={cn(!isLoading && "pointer-events-none absolute inset-0 z-10 animate-efface")}
          onAnimationEnd={handleAnimationEnd}
        >
          {skeleton}
        </div>
      )}
    </div>
  )
}
