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

// Recent versions of Node have their own localStorage, undefined without a file to keep it in, which hides jsdom's.
if (typeof window !== "undefined" && !window.localStorage) {
  const items = new Map<string, string>()
  const storage: Storage = {
    get length() {
      return items.size
    },
    key: (index) => [...items.keys()][index] ?? null,
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, String(value)),
    removeItem: (key) => void items.delete(key),
    clear: () => items.clear(),
  }
  Object.defineProperty(window, "localStorage", { value: storage, configurable: true })
}

// jsdom lays nothing out and has no ResizeObserver: there is never a new size to report.
if (typeof window !== "undefined" && !window.ResizeObserver) {
  window.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}
