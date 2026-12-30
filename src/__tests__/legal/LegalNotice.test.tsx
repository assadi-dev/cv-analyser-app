import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import LegalNoticePage from "@/app/(legal)/mentions-legales/page"
import { PUBLISHER } from "@/app/(legal)/_lib/publisher"

describe("the legal notice", () => {
  it("names who publishes the site and how to reach them", () => {
    render(<LegalNoticePage />)

    expect(screen.getByText(`Directeur de la publication : ${PUBLISHER.name}.`)).toBeInTheDocument()
    expect(screen.getByRole("link", { name: PUBLISHER.contact })).toHaveAttribute("href", `mailto:${PUBLISHER.contact}`)
  })

  it("names the host, with its address and telephone", () => {
    render(<LegalNoticePage />)

    expect(screen.getByText(`${PUBLISHER.host}.`)).toBeInTheDocument()
    expect(screen.getByText(`Téléphone : ${PUBLISHER.hostPhone}.`)).toBeInTheDocument()
  })
})
