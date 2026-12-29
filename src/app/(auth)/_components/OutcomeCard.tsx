"use client"

import { useEffect, useRef, type ComponentProps } from "react"
import { AuthCard } from "./AuthCard"

/** Takes the place of a form once it is sent. The focus follows, so the change is read out. */
export function OutcomeCard(props: Omit<ComponentProps<typeof AuthCard>, "titleRef">) {
  const titleRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => titleRef.current?.focus(), [])
  return <AuthCard titleRef={titleRef} {...props} />
}
