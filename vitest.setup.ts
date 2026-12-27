/**
 * Vitest global setup — runs before every test file.
 *
 * Extends Vitest's expect with @testing-library/jest-dom matchers:
 * toBeInTheDocument(), toHaveClass(), toHaveValue(), etc.
 */
import "@testing-library/jest-dom/vitest"

// jsdom has no PointerEvent, which Base UI builds to turn a key press into a click.
if (typeof window !== "undefined" && !window.PointerEvent) {
  window.PointerEvent = class PointerEvent extends MouseEvent {} as typeof window.PointerEvent
}
