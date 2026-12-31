import { describe, expect, it } from "vitest"
import { offerLink } from "@/app/(dashboard)/candidatures/_lib/links"

describe("offerLink", () => {
  it("names the site", () => {
    expect(offerLink(" https://www.hellowork.com/fr-fr/emplois/1.html ")).toEqual({
      href: "https://www.hellowork.com/fr-fr/emplois/1.html",
      site: "hellowork.com",
    })
  })

  it.each([null, "", "   ", "hellowork.com/1", "https://", "javascript:alert(1)"])("has none for %j", (url) => {
    expect(offerLink(url)).toBeNull()
  })
})
