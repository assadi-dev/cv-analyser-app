import { beforeEach, describe, expect, it } from "vitest"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { AdviceCard } from "@/app/(dashboard)/analyser/_components/results/AdviceCard"
import { DemandsCard } from "@/app/(dashboard)/analyser/_components/results/DemandsCard"
import { useDemands } from "@/app/(dashboard)/analyser/_hooks/useDemands"
import { useAnswersStore } from "@/store/answers.store"
import { analyse } from "./analyses"

function Page() {
  const demands = useDemands(analyse)
  return (
    <>
      <DemandsCard {...demands} />
      <AdviceCard {...demands} />
    </>
  )
}

const region = () => screen.getByRole("region", { name: "Conseil" })
const buttons = () => within(region().parentElement!).getAllByRole("button")

beforeEach(() => useAnswersStore.setState({ byAnalyse: {} }))

describe("AdviceCard", () => {
  it("slides its words in one after the other, then fades its buttons in without moving them", () => {
    render(<Page />)
    const [label, text] = [region().querySelector("p"), region().lastElementChild]
    expect(label).toHaveClass("glisse", "rang-0")
    expect(within(region()).getByRole("heading")).toHaveClass("glisse", "rang-1")
    expect(text).toHaveClass("glisse", "rang-2")

    expect(buttons()[0]).toHaveClass("fondu", "rang-3")
    expect(buttons()[1]).toHaveClass("fondu", "rang-4")
    for (const button of buttons()) expect(button).not.toHaveClass("glisse")
  })

  it("brings the demands up one after the other, once", async () => {
    render(<Page />)
    const pills = () => within(screen.getByRole("group", { name: "Les demandes de l'offre" })).getAllByRole("button")
    const before = pills()
    before.forEach((pill, index) => {
      expect(pill).toHaveClass("monte")
      expect(pill.style.getPropertyValue("--rang")).toBe(String(index))
    })
    await userEvent.click(before[1]!)
    expect(pills()).toEqual(before)
  })

  it("plays again at each click on a demand, even the one already chosen", async () => {
    render(<Page />)
    for (const name of [/Kubernetes/, /Kubernetes/, /Python/]) {
      const [heading, demand] = [within(region()).getByRole("heading"), screen.getByRole("button", { name })]
      await userEvent.click(demand)
      expect(within(region()).getByRole("heading")).not.toBe(heading)
      expect(demand).toHaveFocus()
    }
  })

  it("plays again for an answer, which keeps the focus, but not when it is drawn again", async () => {
    const { rerender } = render(<Page />)
    const heading = within(region()).getByRole("heading")
    rerender(<Page />)
    expect(within(region()).getByRole("heading")).toBe(heading)

    await userEvent.click(screen.getByRole("button", { name: "Je ne l'ai pas pratiqué" }))
    expect(within(region()).getByRole("heading")).not.toBe(heading)
    expect(region()).toHaveTextContent("On la laisse de côté")
    await new Promise(requestAnimationFrame)
    expect(buttons()[0]).toHaveFocus()
  })
})
