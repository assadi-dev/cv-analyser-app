import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { ChatReasoning } from "../../app/(dashboard)/analyser/_components/ChatBot/ChatReasoning"

describe("ChatReasoning", () => {
  it("is a plain line while nothing has been written, with nothing to open", () => {
    render(<ChatReasoning text="" running />)

    expect(screen.getByText("Réflexion en cours")).toBeInTheDocument()
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })

  it("says it is done once the model has finished", () => {
    render(<ChatReasoning text="" running={false} />)

    expect(screen.getByText("Réflexion terminée")).toBeInTheDocument()
  })

  it("is open while the model thinks", () => {
    render(<ChatReasoning text="Je compare les mots-clés." running />)

    expect(screen.getByRole("button")).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByText("Je compare les mots-clés.")).toBeVisible()
  })

  it("is closed once finished, and opens on click", async () => {
    render(<ChatReasoning text="Je compare les mots-clés." running={false} />)

    const trigger = screen.getByRole("button")
    expect(trigger).toHaveAttribute("aria-expanded", "false")
    expect(screen.queryByText("Je compare les mots-clés.")).not.toBeInTheDocument()

    await userEvent.click(trigger)

    expect(trigger).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByText("Je compare les mots-clés.")).toBeVisible()
  })

  it("keeps the reader's choice when the model finishes", async () => {
    const { rerender } = render(<ChatReasoning text="Je compare." running />)

    // The reader closes it while it is still thinking…
    await userEvent.click(screen.getByRole("button"))
    expect(screen.getByRole("button")).toHaveAttribute("aria-expanded", "false")

    // …and finishing does not reopen or reset it.
    rerender(<ChatReasoning text="Je compare." running={false} />)
    expect(screen.getByRole("button")).toHaveAttribute("aria-expanded", "false")
  })
})
