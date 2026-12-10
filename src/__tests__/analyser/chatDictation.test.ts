import { describe, it, expect } from "vitest"
import { appendDictation } from "../../app/(dashboard)/analyser/_lib/chat-dictation"

describe("appendDictation", () => {
  it("puts the transcript after what was already typed, with a space between", () => {
    expect(appendDictation("Bonjour", "j'ai une question")).toBe("Bonjour j'ai une question")
  })

  it("does not double the space or the line break the draft already ends with", () => {
    expect(appendDictation("Bonjour ", "à tous")).toBe("Bonjour à tous")
    expect(appendDictation("Ligne 1\n", "ligne 2")).toBe("Ligne 1\nligne 2")
  })

  it("is the transcript alone on an empty or blank draft", () => {
    expect(appendDictation("", "bonjour")).toBe("bonjour")
    expect(appendDictation("   ", "bonjour")).toBe("bonjour")
  })

  it("leaves the draft as it was while nothing has been heard", () => {
    expect(appendDictation("Bonjour ", "")).toBe("Bonjour ")
  })

  it("replaces the previous transcript when the browser revises it, since the base never changes", () => {
    expect(appendDictation("Bonjour", "mon sc")).toBe("Bonjour mon sc")
    expect(appendDictation("Bonjour", "mon score")).toBe("Bonjour mon score")
  })
})
