import { describe, it, expect, vi, beforeEach } from "vitest"
import type { ReactNode } from "react"
import { renderHook, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

vi.mock("../../app/(dashboard)/candidatures/_api/candidatures.api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../app/(dashboard)/candidatures/_api/candidatures.api")>()),
  createCandidature: vi.fn(),
}))
vi.mock("@/hooks/useToast", () => ({ useToast: () => ({ success: vi.fn(), error: vi.fn() }) }))

import { createCandidature } from "../../app/(dashboard)/candidatures/_api/candidatures.api"
import { useAddCandidature } from "../../app/(dashboard)/candidatures/_hooks/useAddCandidature"
import {
  CANDIDATURE_FORM_DEFAULTS,
  type CandidatureFormValues,
} from "../../app/(dashboard)/candidatures/_lib/candidature.schema"

const create = vi.mocked(createCandidature)

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { mutations: { retry: false } } })}>
    {children}
  </QueryClientProvider>
)

const values = (overrides: Partial<CandidatureFormValues> = {}): CandidatureFormValues => ({
  ...CANDIDATURE_FORM_DEFAULTS,
  company_name: "Datameid",
  job_title: "Dev IA",
  job_description: "Offre",
  ...overrides,
})

describe("useAddCandidature", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    create.mockResolvedValue({} as never)
  })

  it("sends the analysis to attach", async () => {
    const { result } = renderHook(() => useAddCandidature(), { wrapper })

    result.current.mutate(values({ analyse_id: "analyse-1" }))

    await waitFor(() => expect(create).toHaveBeenCalled())
    expect(create.mock.calls[0]?.[0]).toMatchObject({ analyse_id: "analyse-1" })
  })

  it("sends null, not an empty string, when there is no analysis", async () => {
    const { result } = renderHook(() => useAddCandidature(), { wrapper })

    result.current.mutate(values())

    await waitFor(() => expect(create).toHaveBeenCalled())
    expect(create.mock.calls[0]?.[0]).toMatchObject({ analyse_id: null })
  })
})
