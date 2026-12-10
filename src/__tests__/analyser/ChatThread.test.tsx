import type { ComponentProps } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"

import { ChatThread } from "@/app/(dashboard)/analyser/_components/ChatBot/ChatThread"
import type { ChatMessageItem } from "@/app/(dashboard)/analyser/_types"

// jsdom has no layout, so the scrolling itself cannot be measured here (it was
// checked in a real browser). What these tests pin down is the configuration
// that behaviour depends on.
const seen = vi.hoisted(() => ({ autoScroll: [] as Array<boolean | undefined> }))

vi.mock("@/components/ui/message-scroller", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/components/ui/message-scroller")>()
  return {
    ...actual,
    MessageScrollerProvider: (props: ComponentProps<typeof actual.MessageScrollerProvider>) => {
      seen.autoScroll.push(props.autoScroll)
      return <actual.MessageScrollerProvider {...props} />
    },
  }
})

const messages: ChatMessageItem[] = [
  { id: "u1", role: "user", content: "Une question", timestamp: "" },
  { id: "a1", role: "assistant", content: "Une réponse", timestamp: "" },
]

describe("ChatThread scrolling", () => {
  beforeEach(() => {
    seen.autoScroll.length = 0
  })

  it("follows the bottom while the reader is there", () => {
    render(<ChatThread messages={messages} />)

    // Without it the thinking and the answer grow out of sight.
    expect(seen.autoScroll.length).toBeGreaterThan(0)
    expect(seen.autoScroll.every((value) => value === true)).toBe(true)
  })

  it("does not pin the person's question to the top", () => {
    const { container } = render(<ChatThread messages={messages} />)

    expect(container.querySelectorAll("[data-message-id]")).toHaveLength(2)
    // An anchored question stops the thread from following the bottom: a long
    // answer would start below the fold and stay there.
    expect(container.querySelector('[data-scroll-anchor="true"]')).toBeNull()
  })

  it("offers a way back to the latest message", () => {
    render(<ChatThread messages={messages} />)

    expect(screen.getByText("Aller au dernier message")).toBeInTheDocument()
  })
})
