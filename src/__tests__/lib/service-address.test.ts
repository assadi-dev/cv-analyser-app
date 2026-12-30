import { expect, it, vi } from "vitest"
import { isValidAddress } from "@/lib/ai-provider/address"

it("only accepts https for a service, except on this machine during development", () => {
  expect(isValidAddress("custom", "https://llm.example.com/v1")).toBe(true)
  expect(isValidAddress("custom", "http://localhost:1234/v1")).toBe(true)
  for (const bad of ["", "llm.example.com", "http://llm.example.com", "https://a:b@llm.example.com", "https://x.fr?k=1"]) {
    expect(isValidAddress("custom", bad)).toBe(false)
  }
  vi.stubEnv("NODE_ENV", "production")
  expect(isValidAddress("custom", "http://localhost:1234/v1")).toBe(false)
  vi.unstubAllEnvs()
})
