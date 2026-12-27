// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"

const { getSession, get, put, remove, file } = vi.hoisted(() => ({ getSession: vi.fn(), get: vi.fn(), put: vi.fn(), remove: vi.fn(), file: vi.fn() }))
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }))
vi.mock("@/lib/api", async (original) => ({ ...(await original<object>()), apiExternal: { get, put, delete: remove, file } }))
vi.mock("@/lib/apiCall", () => ({ headersStructureFromSession: async () => ({ headers: { Authorization: "Bearer t" } }) }))

import { ApiRequestError } from "@/lib/api"
import * as goalRoute from "@/app/api/(goal)/goal/route"
import { GET as getCvFile } from "@/app/api/(cvs)/cvs/[id]/file/route"
import { GET as getApplications } from "@/app/api/(stats)/stats/applications/route"

const request = (path: string, init?: { method: string; body?: string }) => new NextRequest(`http://localhost${path}`, init)
const valid = { applications_target: 4, period: "week", score_target: 80, duration_months: null }

beforeEach(() => {
  vi.resetAllMocks()
  getSession.mockResolvedValue({ user: { api: { token: "t" } } })
})

describe("relay to the API", () => {
  it("refuses a visitor without calling the API", async () => {
    getSession.mockResolvedValue(null)
    expect((await getApplications(request("/api/stats/applications"))).status).toBe(401)
    expect(get).not.toHaveBeenCalled()
  })
  it("passes the time zone on, escaped", async () => {
    get.mockResolvedValue({ total: 0 })
    await getApplications(request("/api/stats/applications?timezone=Europe%2FParis%26a%3D1"))
    expect(get.mock.calls[0]?.[0]).toBe("/api/v1/stats/applications?timezone=Europe%2FParis%26a%3D1")
  })
  it("keeps the status of a failure", async () => {
    get.mockRejectedValue(new ApiRequestError(503, "DOWN", "x"))
    const response = await getApplications(request("/api/stats/applications"))
    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({ error: { code: "DOWN", message: "x" } })
  })
  it("answers 500 when the API cannot be reached", async () => {
    get.mockRejectedValue(new TypeError("fetch failed"))
    expect((await getApplications(request("/api/stats/applications"))).status).toBe(500)
  })
  it("tells no goal from a failure", async () => {
    get.mockResolvedValue(null)
    const response = await goalRoute.GET(request("/api/goal"))
    expect(response.status).toBe(200)
    expect(await response.json()).toBeNull()
  })
  it("saves a valid goal and nothing else", async () => {
    put.mockResolvedValue(valid)
    await goalRoute.PUT(request("/api/goal", { method: "PUT", body: JSON.stringify({ ...valid, user_id: "x" }) }))
    expect(put.mock.calls[0]?.[1]).toEqual(valid)
    for (const body of ["{", JSON.stringify({ ...valid, applications_target: 0 })]) {
      expect((await goalRoute.PUT(request("/api/goal", { method: "PUT", body }))).status).toBe(422)
    }
    expect(put).toHaveBeenCalledTimes(1)
  })
  it("answers 204 once the goal is deleted", async () => {
    remove.mockResolvedValue(undefined)
    expect((await goalRoute.DELETE(request("/api/goal", { method: "DELETE" }))).status).toBe(204)
  })
  it("passes a file through, with the headers that say how to open it and no other", async () => {
    file.mockResolvedValue(new Response("%PDF", { headers: { "content-type": "application/pdf", "x-content-type-options": "nosniff", server: "x" } }))
    const response = await getCvFile(request("/api/cvs/a%2Fb/file"), { params: Promise.resolve({ id: "a/b" }) })
    expect(file.mock.calls[0]?.[0]).toBe("/api/v1/cvs/a%2Fb/file")
    expect(await response.text()).toBe("%PDF")
    expect(response.headers.get("content-type")).toBe("application/pdf")
    expect(response.headers.get("x-content-type-options")).toBe("nosniff")
    expect(response.headers.has("server")).toBe(false)
  })
})
