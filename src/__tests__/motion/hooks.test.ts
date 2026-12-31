import { describe, expect, it } from "vitest"
import { act, renderHook } from "@testing-library/react"
import { useNewIds } from "@/hooks/useNewIds"
import { useLandings } from "@/app/(dashboard)/candidatures/_hooks/useLandings"

describe("useNewIds", () => {
  it("gives what the last change added, and nothing at first", () => {
    const { result, rerender } = renderHook(({ ids }) => useNewIds(ids), { initialProps: { ids: ["a", "b"] } })
    expect(result.current).toEqual([])

    rerender({ ids: ["c", "a", "b"] })
    expect(result.current).toEqual(["c"])
    // The same candidatures, read again.
    rerender({ ids: ["c", "a", "b"] })
    expect(result.current).toEqual(["c"])
    rerender({ ids: ["a", "b"] })
    expect(result.current).toEqual([])
  })
})

describe("useLandings", () => {
  const start = () => renderHook(({ order }) => useLandings(order), { initialProps: { order: "a|b/" } })

  it("counts a landing once the released card is in its place, and none when it goes back", () => {
    const { result, rerender } = start()
    act(() => result.current.land("a"))
    expect(result.current.landingOf("a")).toBe(0)

    rerender({ order: "b/a" })
    expect(result.current.landingOf("a")).toBe(1)
    expect(result.current.landingOf("b")).toBe(0)
    // Undone: the same element flies back.
    rerender({ order: "a|b/" })
    expect(result.current.landingOf("a")).toBe(1)
  })

  it("forgets a card put back where it was when another one moves", () => {
    const { result, rerender } = start()
    act(() => result.current.land("a"))
    act(() => result.current.forget())
    rerender({ order: "a/b" })
    expect(result.current.landingOf("a")).toBe(0)
  })
})
