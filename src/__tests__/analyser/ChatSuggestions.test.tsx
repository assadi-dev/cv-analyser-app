import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { ChatSuggestions } from "../../app/(dashboard)/analyser/_components/chat/ChatSuggestions"

describe("ChatSuggestions", () => {
  it("offers every suggestion as a button", () => {
    render(<ChatSuggestions onSelect={vi.fn()} suggestions={["Première", "Seconde"]} />)

    const group = screen.getByRole("group", { name: "Questions suggérées" })
    expect(group.querySelectorAll("button")).toHaveLength(2)
  })

  it("sends the label of the one that was picked, as is", async () => {
    const onSelect = vi.fn()
    render(<ChatSuggestions onSelect={onSelect} suggestions={["Première", "Seconde"]} />)

    await userEvent.click(screen.getByRole("button", { name: "Seconde" }))

    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledWith("Seconde")
  })

  it("does nothing while disabled", async () => {
    const onSelect = vi.fn()
    render(<ChatSuggestions onSelect={onSelect} suggestions={["Première"]} disabled />)

    const button = screen.getByRole("button", { name: "Première" })
    expect(button).toBeDisabled()
    await userEvent.click(button)

    expect(onSelect).not.toHaveBeenCalled()
  })
})
