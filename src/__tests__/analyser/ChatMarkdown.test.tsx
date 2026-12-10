import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

// Shiki loads grammars asynchronously; the highlighting itself is not what is
// under test here, only that a fence becomes a CodeBlock.
vi.mock("@/hooks/use-highlighted-code", () => ({
  useHighlightedCode: (code: string) => code.split("\n"),
}))

import { ChatMarkdown } from "../../app/(dashboard)/analyser/_components/ChatBot/ChatMarkdown"

const FENCE = "Voici le code :\n\n```ts\nconst score = 80\nconsole.log(score)\n```\n"

describe("ChatMarkdown", () => {
  it("renders a fenced block as a CodeBlock titled with its language", () => {
    const { container } = render(<ChatMarkdown content={FENCE} />)

    expect(container.querySelector("[data-slot=code-block]")).toBeInTheDocument()
    expect(container.querySelector("[data-slot=code-block-title]")).toHaveTextContent("ts")
    expect(container.querySelectorAll("[data-slot=code-block-line]")).toHaveLength(2)
    expect(screen.getByText("const score = 80")).toBeInTheDocument()
  })

  it("gives the block a copy button holding the code, without its trailing newline", async () => {
    const user = userEvent.setup()
    render(<ChatMarkdown content={FENCE} />)
    const writeText = vi.spyOn(navigator.clipboard, "writeText")

    await user.click(screen.getByRole("button", { name: "Copier" }))

    expect(writeText).toHaveBeenCalledWith("const score = 80\nconsole.log(score)")
    expect(await screen.findByRole("button", { name: "Copié" })).toBeInTheDocument()
  })

  it("falls back to a plain title for a fence without a language", () => {
    const { container } = render(<ChatMarkdown content={"```\nhello\n```"} />)

    expect(container.querySelector("[data-slot=code-block-title]")).toHaveTextContent("text")
  })

  it("leaves inline code and prose alone", () => {
    const { container } = render(<ChatMarkdown content={"Ajoutez `React` et **TypeScript**."} />)

    expect(container.querySelector("[data-slot=code-block]")).not.toBeInTheDocument()
    expect(container.querySelector("code")).toHaveTextContent("React")
    expect(container.querySelector("strong")).toHaveTextContent("TypeScript")
  })
})
