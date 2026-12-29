"use client"

import { Component, type ReactNode } from "react"
import { logError } from "@/lib/logger"

/** An animation that does not load, or breaks, leaves the still example alone. */
export class ExampleBoundary extends Component<{ children: ReactNode }, { hasFailed: boolean }> {
  override state = { hasFailed: false }

  static getDerivedStateFromError() {
    return { hasFailed: true }
  }

  override componentDidCatch(error: Error) {
    logError(error, "ExampleBoundary")
  }

  override render() {
    return this.state.hasFailed ? null : this.props.children
  }
}
