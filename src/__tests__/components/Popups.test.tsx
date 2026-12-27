import { useState } from "react"
import { describe, it, expect } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { Combobox } from "@/components/ui/combobox"

describe("Combobox", () => {
  function Field() {
    const [value, setValue] = useState("gemma")
    return <Combobox aria-label="Modèle" value={value} onChange={setValue} options={["gemma", "mistral"]} />
  }

  it("starts in the search field, accepts a value of its own, and gives the focus back", async () => {
    render(<Field />)
    const trigger = screen.getByRole("button", { name: "Modèle" })
    await userEvent.click(trigger)
    const search = await screen.findByRole("textbox")
    await waitFor(() => expect(search).toHaveFocus())

    await userEvent.clear(search)
    await userEvent.type(search, "mon-modele{Enter}")

    expect(trigger).toHaveTextContent("mon-modele")
    await waitFor(() => expect(screen.queryByRole("textbox")).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
  })

  it("picks an option of the list", async () => {
    render(<Field />)
    await userEvent.click(screen.getByRole("button", { name: "Modèle" }))
    await userEvent.clear(await screen.findByRole("textbox"))
    await userEvent.click(await screen.findByRole("button", { name: "mistral" }))
    expect(screen.getByRole("button", { name: "Modèle" })).toHaveTextContent("mistral")
  })
})
