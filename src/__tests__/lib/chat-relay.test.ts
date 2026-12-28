import { expect, it, vi } from "vitest"
import { NextRequest } from "next/server"

vi.mock("@/lib/auth", () => ({ auth: { api: { getSession: vi.fn(async () => ({})) } } }))
vi.mock("@/lib/apiCall", () => ({ headersStructureFromSession: vi.fn(async () => ({ headers: {} })) }))

import { POST } from "@/app/api/ia/chat/stream/route"

it("passes on what the AI service lacks, with its status", async () => {
  const error = { code: "AI_SERVICE_NOT_CONFIGURED", message: "x", context: { cause: "model_missing", provider: "openai" } }
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ error, request_id: "r" }), { status: 409 })))
  const body = JSON.stringify({ question: "Pourquoi ?", analyse_id: "3f77c760-e4bf-4982-a826-b15cbb26f95c" })
  const response = await POST(new NextRequest("http://localhost/api/ia/chat/stream", { method: "POST", body }))
  expect(response.status).toBe(409)
  expect(await response.json()).toMatchObject({ code: "AI_SERVICE_NOT_CONFIGURED", cause: "model_missing" })
  vi.unstubAllGlobals()
})
