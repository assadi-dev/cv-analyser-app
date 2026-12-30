import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

// Shiki loads grammars asynchronously; the highlighting itself is not what is
// under test here, only that a fence becomes a CodeBlock.
vi.mock("@/hooks/use-highlighted-code", () => ({
  useHighlightedCode: (code: string) => code.split("\n"),
}))

import { ChatMarkdown as Markdown } from "../../app/(dashboard)/analyser/_components/chat/ChatMarkdown"
import type { Demand } from "../../app/(dashboard)/analyser/_types"

const onAdded = vi.fn()
const ChatMarkdown = (props: { content: string; demand?: Demand }) => <Markdown onAdded={onAdded} {...props} />

const airflow: Demand = { id: "airflow", label: "Airflow", state: "todo", mentions: 2, advice: { title: "", text: "" } }
const LINE = "Une ligne à placer :\n\n> Mise en place d'**Airflow**, avec reprise après échec.\n"

const FENCE = "Voici le code :\n\n```ts\nconst score = 80\nconsole.log(score)\n```\n"

describe("ChatMarkdown", () => {
  it("fetches no picture an answer names, and keeps its caption", () => {
    const { container } = render(
      <ChatMarkdown content={"Voici.\n\n![Schéma](https://exemple.test/a.png)\n\n![][b]\n\n[b]: https://exemple.test/b.png"} />,
    )

    expect(container.querySelector("img")).toBeNull()
    expect(container).toHaveTextContent("Schéma")
  })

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

  it("copies the line proposed for the CV, without its markup", async () => {
    const user = userEvent.setup()
    render(<ChatMarkdown content={LINE} />)
    const writeText = vi.spyOn(navigator.clipboard, "writeText")

    await user.click(screen.getByRole("button", { name: "Copier la ligne" }))

    expect(writeText).toHaveBeenCalledWith("Mise en place d'Airflow, avec reprise après échec.")
    expect(await screen.findByRole("button", { name: "Copié" })).toBeInTheDocument()
    // No demand was named: nothing to mark as added.
    expect(screen.queryByRole("button", { name: "C'est ajouté à mon CV" })).not.toBeInTheDocument()
  })

  it("marks the demand as added from the line, and keeps the focus there", async () => {
    const { rerender } = render(<ChatMarkdown content={LINE} demand={airflow} />)

    await userEvent.click(screen.getByRole("button", { name: "C'est ajouté à mon CV" }))
    expect(onAdded).toHaveBeenCalledWith("airflow")
    expect(screen.getByRole("button", { name: "Copier la ligne" })).toHaveFocus()

    rerender(<ChatMarkdown content={LINE} demand={{ ...airflow, state: "added" }} />)
    expect(screen.getByText("Airflow ajouté")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "C'est ajouté à mon CV" })).not.toBeInTheDocument()
  })
})
