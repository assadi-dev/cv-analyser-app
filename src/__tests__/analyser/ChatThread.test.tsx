import type { ComponentProps } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"

import { ChatThread as Thread } from "@/app/(dashboard)/analyser/_components/chat/ChatThread"
import type { ChatMessageItem } from "@/app/(dashboard)/analyser/_types"

// jsdom has no layout, so the scrolling itself cannot be measured here (it was
// checked in a real browser). What these tests pin down is the configuration
// that behaviour depends on.
const seen = vi.hoisted(() => ({
  autoScroll: [] as Array<boolean | undefined>,
  scrollToEnd: vi.fn(),
}))

vi.mock("@/components/ui/message-scroller", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/components/ui/message-scroller")>()
  return {
    ...actual,
    MessageScrollerProvider: (props: ComponentProps<typeof actual.MessageScrollerProvider>) => {
      seen.autoScroll.push(props.autoScroll)
      return <actual.MessageScrollerProvider {...props} />
    },
    useMessageScroller: () => ({ ...actual.useMessageScroller(), scrollToEnd: seen.scrollToEnd }),
  }
})

function ChatThread(props: Partial<ComponentProps<typeof Thread>> & { messages: ChatMessageItem[] }) {
  return <Thread demands={[]} onAdded={vi.fn()} intro={null} {...props} />
}

const messages: ChatMessageItem[] = [
  { id: "u1", role: "user", content: "Une question", timestamp: "" },
  { id: "a1", role: "assistant", content: "Une réponse", timestamp: "" },
]

describe("ChatThread scrolling", () => {
  beforeEach(() => {
    seen.autoScroll.length = 0
    seen.scrollToEnd.mockClear()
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

  describe("when the person sends a message", () => {
    const question = (id: string): ChatMessageItem => ({ id, role: "user", content: "Encore ?", timestamp: "" })
    const reply = (id: string): ChatMessageItem => ({ id, role: "assistant", content: "Voilà.", timestamp: "" })

    it("brings the thread to its end", () => {
      const { rerender } = render(<ChatThread messages={messages} />)

      rerender(<ChatThread messages={[...messages, question("u2")]} isThinking />)

      // A reader who scrolled up has left the automatic following: without this
      // the question they just sent would appear out of sight.
      expect(seen.scrollToEnd).toHaveBeenCalledTimes(1)
      expect(seen.scrollToEnd).toHaveBeenCalledWith({ behavior: "smooth" })
    })

    it("does so for every message they send", () => {
      const first = [...messages, question("u2")]
      const second = [...first, reply("a2"), question("u3")]
      const { rerender } = render(<ChatThread messages={messages} />)

      rerender(<ChatThread messages={first} />)
      rerender(<ChatThread messages={second} />)

      expect(seen.scrollToEnd).toHaveBeenCalledTimes(2)
    })

    it("does not move a reader who scrolled up when the answer arrives", () => {
      const asked = [...messages, question("u2")]
      const { rerender } = render(<ChatThread messages={messages} />)
      rerender(<ChatThread messages={asked} isThinking />)
      seen.scrollToEnd.mockClear()

      rerender(<ChatThread messages={[...asked, reply("a2")]} />)

      expect(seen.scrollToEnd).not.toHaveBeenCalled()
    })

    it("does not count a message that was already there when the thread opened", () => {
      // A conversation reopened from its history, ending on an unanswered question.
      render(<ChatThread messages={[...messages, question("u2")]} />)

      expect(seen.scrollToEnd).not.toHaveBeenCalled()
    })

    it("does not scroll again when the thread re-renders around the same message", () => {
      const asked = [...messages, question("u2")]
      const { rerender } = render(<ChatThread messages={messages} />)

      rerender(<ChatThread messages={asked} isThinking reasoning="Je compare" />)
      rerender(<ChatThread messages={asked} isThinking reasoning="Je compare le CV" />)

      expect(seen.scrollToEnd).toHaveBeenCalledTimes(1)
    })
  })
})
