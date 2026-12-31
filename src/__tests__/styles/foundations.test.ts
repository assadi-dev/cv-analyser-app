// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import postcss from "postcss"
import tailwind from "@tailwindcss/postcss"
import { DURATION, EASE } from "@/lib/motion"
import { contrastRatio } from "./contrast"

/**
 * Checks the compiled stylesheet, not the source: a class that Tailwind does
 * not know is dropped without a word, and the component simply looks wrong.
 */
const FILE = resolve(__dirname, "../../app/globals.css")
let css = ""

beforeAll(async () => {
  const result = await postcss([tailwind({ optimize: false })]).process(
    readFileSync(FILE, "utf-8"),
    { from: FILE }
  )
  css = result.css
}, 30_000)

/** Final value of a custom property, following `var()` aliases. */
function token(name: string): string {
  const value = css.match(new RegExp(`^\\s*--${name}:\\s*([^;]+);`, "m"))?.[1]?.trim()
  if (!value) throw new Error(`--${name} is missing from the stylesheet`)
  const alias = value.match(/^var\(--([\w-]+)\)$/)?.[1]
  return alias ? token(alias) : value
}

describe("shadcn styles", () => {
  it.each(["bg-secondary", "bg-card", "animate-in"])("compiles .%s", (name) => {
    expect(css).toMatch(new RegExp(`\\.${name}\\s*\\{`))
  })

  it("compiles the variants the popovers and menus animate with", () => {
    expect(css).toMatch(/--tw-enter-scale/)
    expect(css).toMatch(/@keyframes enter/)
  })

  it("gives an uncoloured border the border token", () => {
    expect(css).toMatch(/::file-selector-button\s*\{\s*border-color: var\(--border\)/)
  })

  it.each(["radius", "card-spacing", "font-sans", "font-heading"])("defines --%s", (name) => {
    // The fonts are inlined where they are used, so only the rule matters.
    if (name.startsWith("font-")) expect(css).toMatch(/var\(--font-(nunito|shantell)\)/)
    else expect(token(name)).not.toBe("")
  })

  it("shows a focus ring by default", () => {
    expect(css).toMatch(/:focus-visible\s*\{\s*outline: 2px solid var\(--ring\)/)
  })
})

describe("reduced motion", () => {
  it("stops every CSS animation and transition", () => {
    const block = css.slice(css.lastIndexOf("@media (prefers-reduced-motion: reduce) {\n  *,"))
    expect(block).toMatch(/animation-duration: 1ms !important/)
    expect(block).toMatch(/animation-iteration-count: 1 !important/)
    expect(block).toMatch(/transition-duration: 1ms !important/)
  })
})

describe("contrast", () => {
  const TEXT: [string, string][] = [
    ["foreground", "background"],
    ["muted-foreground", "background"],
    ["muted-foreground", "muted"],
    ["muted-foreground", "color-neutral-light"],
    ["color-neutral-text", "muted"],
    ["primary", "background"],
    ["primary", "secondary"],
    ["primary-foreground", "primary"],
    ["secondary-foreground", "secondary"],
    ["destructive", "background"],
    ["destructive-foreground", "destructive"],
    ...["neutral", "info", "purple", "success", "warning", "danger"].flatMap(
      (tone): [string, string][] => [
        [`color-${tone}-text`, `color-${tone}-light`],
        [`color-${tone}-text`, "background"],
      ]
    ),
    ["color-neutral-text", "color-kanban-to-send"],
    ["color-info-text", "color-kanban-sent"],
    ["color-purple-text", "color-kanban-interview"],
    ["color-danger-text", "color-kanban-rejected"],
    ["color-success-text", "color-kanban-accepted"],
  ]

  it.each(TEXT)("%s on %s reads at 4.5:1", (ink, surface) => {
    expect(contrastRatio(token(ink), token(surface))).toBeGreaterThanOrEqual(4.5)
  })

  it.each(["background", "muted"])("the field border shows at 3:1 on %s", (surface) => {
    expect(contrastRatio(token("input"), token(surface))).toBeGreaterThanOrEqual(3)
  })

  it("the focus ring shows at 3:1", () => {
    expect(contrastRatio(token("ring"), token("background"))).toBeGreaterThanOrEqual(3)
  })
})

describe("motion", () => {
  it.each([
    ["appui", DURATION.press],
    ["bref", DURATION.short],
    ["moyen", DURATION.medium],
    ["ample", DURATION.long],
    ["compte", DURATION.count],
  ])("gives motion/react the duration « %s »", (name, seconds) => {
    expect(token(`transition-duration-${name}`)).toBe(`${Math.round(seconds * 1000)}ms`)
  })

  it.each([
    ["douce", EASE.smooth],
    ["rebond", EASE.bounce],
  ])("gives motion/react the curve « %s »", (name, curve) => {
    expect(token(`ease-${name}`)).toBe(`cubic-bezier(${curve.join(", ")})`)
  })

  it.each([
    "arrive", "bondit", "monte", "glisse", "fondu", "rang-0", "rang-1", "rang-5", "rang-7", "animate-parait", "animate-efface", "animate-ajoute",
    "animate-pousse-x", "animate-pousse-y", "duration-appui", "duration-bref", "duration-moyen", "duration-ample",
    "ease-douce", "ease-rebond",
  ])("compiles .%s", (name) => {
    expect(css).toMatch(new RegExp(`\\.${name}\\s*\\{`))
  })
})
