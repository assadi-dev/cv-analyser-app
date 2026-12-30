// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"

const { post, multipart } = vi.hoisted(() => ({ post: vi.fn(), multipart: vi.fn() }))
vi.mock("@/lib/api-session/with-api-session", () => ({
  withApiSession: (_: Headers, call: (options: object) => unknown) => call({ headers: {} }),
}))
vi.mock("@/lib/api", async (original) => ({ ...(await original<object>()), apiExternal: { post, multipart } }))

import { POST as analyse } from "@/app/api/ia/analyse-stream/route"
import { POST as stop } from "@/app/api/ia/analyse-stream/[analyseId]/stop/route"

const ID = "3f77c760-e4bf-4982-a826-b15cbb26f95c"
const asked = (analyseId: string) =>
  stop(new NextRequest(`http://localhost/api/ia/analyse-stream/${analyseId}/stop`, { method: "POST" }), {
    params: Promise.resolve({ analyseId }),
  })

beforeEach(() => vi.resetAllMocks())

describe("stopping an analysis through the relay", () => {
  it("asks the API, and gives its answer back", async () => {
    post.mockResolvedValue({ cancelled: true, message: "x" })

    const response = await asked(ID)

    expect(await response.json()).toEqual({ cancelled: true, message: "x" })
    expect(post).toHaveBeenCalledWith(`/api/v1/analyses/${ID}/stop`, {}, { headers: {} })
  })

  it("refuses an id that would change the address of the API", async () => {
    expect((await asked("../../account")).status).toBe(400)
    expect(post).not.toHaveBeenCalled()
  })

  it("passes the id of the analysis on with the request", async () => {
    multipart.mockResolvedValue(new Response("data: {}\\n\\n"))
    const body = new FormData()
    body.append("job_description", "Développeur")
    body.append("cv_id", ID)
    body.append("analyse_id", ID)

    await analyse(new NextRequest("http://localhost/api/ia/analyse-stream", { method: "POST", body }))

    expect((multipart.mock.calls[0]?.[1] as FormData).get("analyse_id")).toBe(ID)
  })
})
