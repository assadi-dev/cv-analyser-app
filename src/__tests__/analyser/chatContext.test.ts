import { describe, it, expect } from "vitest"
import {
  contextLevel,
  contextSummary,
  formatPercent,
  formatTokens,
  providerLabel,
  ringFill,
} from "../../app/(dashboard)/analyser/_lib/chat-context"

describe("formatTokens", () => {
  it.each([
    [0, "0"],
    [850, "850"],
    [1_000, "1K"],
    [5_200, "5.2K"],
    [8_192, "8K"],
    [16_384, "16K"],
    [32_768, "32K"],
    [131_072, "128K"],
    [40_960, "40K"],
    [200_000, "200K"],
    [128_000, "128K"],
    [256_000, "256K"],
    [512_000, "512K"],
    [262_144, "256K"],
    [1_000_000, "1M"],
    [1_048_576, "1M"],
    [1_047_576, "1M"],
    [2_000_000, "2M"],
    [1_500_000, "1.5M"],
  ])("writes %i as %s", (count, expected) => {
    expect(formatTokens(count)).toBe(expected)
  })

  it("reads a binary window the way the model card does, not as 32.8K", () => {
    expect(formatTokens(32_768)).toBe("32K")
  })

  it("reads a round decimal window as written, even when it is also a multiple of 1024", () => {
    // 128 000 = 125 x 1024: dividing by 1024 would print 125K.
    expect(formatTokens(128_000)).toBe("128K")
    expect(formatTokens(256_000)).toBe("256K")
  })

  it("never prints a negative or fractional count below one thousand", () => {
    expect(formatTokens(-4)).toBe("0")
    expect(formatTokens(12.6)).toBe("13")
  })
})

describe("providerLabel", () => {
  it("writes each provider as its brand does", () => {
    expect(providerLabel("openai")).toBe("OpenAI")
    expect(providerLabel("openrouter")).toBe("OpenRouter")
    expect(providerLabel("ollama")).toBe("Ollama")
  })

  it("shows a provider this app does not know as it came", () => {
    expect(providerLabel("acme-ai")).toBe("acme-ai")
  })
})

describe("contextLevel", () => {
  it("is calm until three quarters, amber from there, red near the limit", () => {
    expect(contextLevel(0)).toBe("ok")
    expect(contextLevel(74.9)).toBe("ok")
    expect(contextLevel(75)).toBe("high")
    expect(contextLevel(89.9)).toBe("high")
    expect(contextLevel(90)).toBe("full")
    expect(contextLevel(140)).toBe("full")
  })

  it("stays calm when there is no share to judge", () => {
    expect(contextLevel(null)).toBe("ok")
  })
})

describe("ringFill", () => {
  it("cannot draw less than nothing or more than the whole ring", () => {
    expect(ringFill(-3)).toBe(0)
    expect(ringFill(42)).toBe(42)
    expect(ringFill(300)).toBe(100)
  })

  it("draws nothing for an unknown share", () => {
    expect(ringFill(null)).toBe(0)
    expect(ringFill(Number.NaN)).toBe(0)
  })
})

describe("formatPercent", () => {
  it("rounds to a whole number", () => {
    expect(formatPercent(15.7)).toBe("16 %")
    expect(formatPercent(0.4)).toBe("0 %")
  })
})

describe("contextSummary", () => {
  const base = {
    conversation_id: "c1",
    provider: "ollama",
    model: "gemma4:e4b",
    context_window: 131_072,
    used_tokens: 5_200,
    usage_percent: 4,
  }

  it("states the share when it is known", () => {
    expect(contextSummary(base)).toBe("Fenêtre de contexte : 4 % utilisé")
  })

  it("falls back to the token count when the window is unknown", () => {
    expect(contextSummary({ ...base, context_window: null, usage_percent: null })).toBe(
      "Fenêtre de contexte : 5.2K utilisés",
    )
  })

  it("is just the name until something has loaded", () => {
    expect(contextSummary(undefined)).toBe("Fenêtre de contexte")
  })
})
