import { afterEach, describe, expect, it } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"

import { RecommendationsCard } from "@/app/(dashboard)/analyser/_components/results/RecommendationsCard"

const advice = (description: string, title = "Mots-clés") => ({ type: "warning" as const, title, description, impact: "high" as const })

afterEach(cleanup)

describe("RecommendationsCard", () => {
  it("formats the Markdown of the model instead of showing its marks", () => {
    render(<RecommendationsCard recommendations={[advice("Aucun des **mots-clés** : *LangChain*.", "**Manque**")]} />)

    expect(screen.getByText("mots-clés").tagName).toBe("STRONG")
    expect(screen.getByText("LangChain").tagName).toBe("EM")
    expect(screen.getByRole("heading", { name: "Manque" })).toBeInTheDocument()
    expect(screen.getByRole("listitem")).not.toHaveTextContent("*")
  })

  it("fetches no picture the model names", () => {
    const { container } = render(<RecommendationsCard recommendations={[advice("Voici ![x](https://example.com/x.png) le conseil.")]} />)

    expect(container.querySelector("img")).toBeNull()
  })
})
