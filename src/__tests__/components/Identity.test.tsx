import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { render } from "@testing-library/react"
import manifest from "@/app/manifest"
import { Logo } from "@/components/layout/Logo"
import { APP_NAME } from "@/lib/app-name"
import { logoSvg } from "@/lib/logo"

const file = (path: string) => join(process.cwd(), path)

/** Width and height written in the header of a PNG. */
const pngSize = (path: string) => {
  const data = readFileSync(file(path))
  return `${data.readUInt32BE(16)}x${data.readUInt32BE(20)}`
}

describe("identity of the application", () => {
  it("shows the symbol next to the name, without reading it out", () => {
    const { container, getByText } = render(<Logo />)

    expect(getByText(APP_NAME)).toBeInTheDocument()
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
  })

  it("declares what is needed to install the application", () => {
    const { name, display, start_url, icons = [] } = manifest()

    expect({ name, display, start_url }).toEqual({ name: APP_NAME, display: "standalone", start_url: "/analyser" })
    expect(icons.map((icon) => icon.sizes)).toEqual(["192x192", "512x512", "512x512"])
    expect(icons.filter((icon) => icon.purpose === "maskable")).toHaveLength(1)
  })

  it("declares icons that exist, at their size", () => {
    for (const icon of manifest().icons ?? []) {
      expect(existsSync(file(`public${icon.src}`))).toBe(true)
      expect(pngSize(`public${icon.src}`)).toBe(icon.sizes)
    }
    expect(pngSize("src/app/apple-icon.png")).toBe("180x180")
  })

  it("has files drawn from the shape of the code", () => {
    // Fails when the shape has changed and "node scripts/logo.mjs" was not run.
    expect(readFileSync(file("src/app/icon.svg"), "utf8").trim()).toBe(logoSvg({ scale: 1.4 }))
  })
})
