import { describe, it, expect } from "vitest"

import { toChatMessages } from "../../app/(dashboard)/analyser/_api/chat-message.api"
import type { MessageApiResponse } from "../../app/(dashboard)/analyser/_types/api"

const row = (overrides: Partial<MessageApiResponse> = {}): MessageApiResponse => ({
  id: "m1",
  conversation_id: "c1",
  role: "assistant",
  content: "Ajoutez Docker.",
  created_at: "2026-01-01T00:00:00Z",
  ...overrides,
})

describe("toChatMessages", () => {
  const question = row({ id: "q", role: "user" })

  it("brings back what the model thought, with its answer", () => {
    const [message] = toChatMessages([row({ reasoning: "Je compare le CV." })])

    expect(message).toMatchObject({ id: "m1", role: "assistant", content: "Ajoutez Docker.", reasoning: "Je compare le CV." })
  })

  it.each([[null], [undefined], [""]])("leaves a message with no thinking (%s) as it was", (reasoning) => {
    const [message] = toChatMessages([row({ reasoning })])

    expect(message).not.toHaveProperty("reasoning")
  })

  it("leaves out a last answer cut short, so that its question can be asked again", () => {
    expect(toChatMessages([question, row({ is_partial: true })]).map(({ id }) => id)).toEqual(["q"])
    // Further up, the conversation went on: it stays.
    expect(toChatMessages([row({ is_partial: true }), question])).toHaveLength(2)
  })

  it("keeps a last answer the user stopped, and says it was", () => {
    const [, answer] = toChatMessages([question, row({ is_partial: true, is_cancelled: true })])

    expect(answer).toMatchObject({ role: "assistant", isCancelled: true })
  })

  it("says the answer to a question was stopped before anything of it", () => {
    const [message] = toChatMessages([{ ...question, is_cancelled: true }])

    expect(message).toMatchObject({ role: "user", isCancelled: true })
  })
})
