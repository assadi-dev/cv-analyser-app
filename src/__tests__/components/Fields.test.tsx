import { describe, expect, it, vi } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useForm } from "react-hook-form"

import { Checkbox } from "@/components/ui/checkbox"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const MODES = [
  { value: "remote", label: "Télétravail" },
  { value: "hybrid", label: "Hybride" },
]

function Example({ onSubmit }: { onSubmit: (values: unknown) => void }) {
  const form = useForm({ defaultValues: { title: "", mode: "remote" } })
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((values) => onSubmit(values))}>
        <FormField
          control={form.control}
          name="title"
          rules={{ required: "Intitulé requis" }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Intitulé</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="mode"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Mode</FormLabel>
              <Select items={MODES} value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {MODES.map((o) => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormItem>
          )}
        />
        <button type="submit">Envoyer</button>
      </form>
    </Form>
  )
}

describe("fields in a form", () => {
  it("shows the label of the choice, not its value", () => {
    render(<Example onSubmit={vi.fn()} />)

    expect(screen.getByRole("combobox", { name: "Mode" })).toHaveTextContent("Télétravail")
  })

  it("sends what was typed and chosen with the keyboard", async () => {
    const onSubmit = vi.fn()
    const user = userEvent.setup()
    render(<Example onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText("Intitulé"), "Développeur")
    screen.getByRole("combobox", { name: "Mode" }).focus()
    await user.keyboard("{Enter}")
    await screen.findByRole("option", { name: "Hybride" })
    await user.keyboard("{ArrowDown}{Enter}")
    await waitFor(() => expect(screen.getByRole("combobox", { name: "Mode" })).toHaveTextContent("Hybride"))
    await user.click(screen.getByRole("button", { name: "Envoyer" }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ title: "Développeur", mode: "hybrid" }))
  })

  it("links the error to its field and moves the focus there", async () => {
    render(<Example onSubmit={vi.fn()} />)
    await userEvent.click(screen.getByRole("button", { name: "Envoyer" }))

    const input = screen.getByLabelText("Intitulé")
    const message = await screen.findByText("Intitulé requis")
    expect(input).toHaveAttribute("aria-invalid", "true")
    expect(input.getAttribute("aria-describedby")).toContain(message.id)
    expect(input).toHaveFocus()
  })
})

describe("Checkbox", () => {
  it("answers to its label and to the space bar", async () => {
    const onCheckedChange = vi.fn()
    render(
      <label>
        <Checkbox onCheckedChange={onCheckedChange} /> Se souvenir de moi
      </label>,
    )
    const box = screen.getByRole("checkbox", { name: "Se souvenir de moi" })

    await userEvent.click(screen.getByText("Se souvenir de moi"))
    expect(box).toBeChecked()

    box.focus()
    await userEvent.keyboard(" ")
    expect(box).not.toBeChecked()
    expect(onCheckedChange).toHaveBeenCalledTimes(2)
  })
})
