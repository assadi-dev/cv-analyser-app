import { describe, expect, it } from "vitest"
import { offerHref } from "@/app/(dashboard)/candidatures/_lib/links"

describe("offerHref", () => {
  it("is the address, without the spaces around it", () => {
    expect(offerHref(" https://www.hellowork.com/fr-fr/emplois/1.html ")).toBe("https://www.hellowork.com/fr-fr/emplois/1.html")
  })

  it.each([null, "", "   ", "hellowork.com/1", "https://", "javascript:alert(1)"])("has none for %j", (url) => {
    expect(offerHref(url)).toBeNull()
  })
})
