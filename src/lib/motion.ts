/**
 * The durations and curves of globals.css, in seconds, for motion/react, which
 * cannot read CSS variables. A test keeps the two in step (foundations.test.ts).
 */
export const DURATION = { press: 0.1, short: 0.16, medium: 0.24, long: 0.32, count: 0.8 } as const

export const EASE = {
  /** For what moves. */
  smooth: [0.22, 1, 0.36, 1],
  /** For small rewards only: it goes past its end, then comes back. */
  bounce: [0.3, 1.5, 0.5, 1],
} as const

/** Not in jsdom, nor in an old browser: what moves is then in its place at once. */
export const canAnimate = () => typeof Element !== "undefined" && "getAnimations" in Element.prototype
