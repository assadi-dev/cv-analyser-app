import { describe, it, expect } from "vitest"

import { messagesMapperFromApiResponse } from "../../app/(dashboard)/analyser/_api/initialState"

const row = (overrides: Record<string, unknown> = {}) => ({
  id: "m1",
  conversation_id: "c1",
  role: "assistant",
  content: "Ajoutez Docker.",
  created_at: "2026-01-01T00:00:00Z",
  ...overrides,
})

describe("messagesMapperFromApiResponse", () => {
  it("brings back what the model thought, with its answer", () => {
    const [message] = messagesMapperFromApiResponse([row({ reasoning: "Je compare le CV." })])

    expect(message).toMatchObject({ id: "m1", role: "assistant", content: "Ajoutez Docker.", reasoning: "Je compare le CV." })
  })

  it.each([[null], [undefined], [""]])("leaves a message with no thinking (%s) as it was", (reasoning) => {
    const [message] = messagesMapperFromApiResponse([row({ reasoning })])

    expect(message).not.toHaveProperty("reasoning")
  })
})
