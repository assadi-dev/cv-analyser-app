import { beforeEach, describe, expect, it, vi } from "vitest"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { NuqsTestingAdapter } from "nuqs/adapters/testing"

const mocks = vi.hoisted(() => ({
  verify: vi.fn(), get: vi.fn(), post: vi.fn(), signOut: vi.fn(), deleteUser: vi.fn(), success: vi.fn(), error: vi.fn(),
}))
vi.mock("@/lib/auth-client", () => ({
  verifyEmail: { api: mocks.verify },
  authClient: { deleteUser: mocks.deleteUser },
}))
vi.mock("@/lib/api", async (original) => ({
  ...(await original<typeof import("@/lib/api")>()),
  api: { get: mocks.get, post: mocks.post },
}))
vi.mock("@/hooks/useSignOut", () => ({ useSignOut: () => mocks.signOut }))
vi.mock("@/hooks/useToast", () => ({ useToast: () => ({ success: mocks.success, error: mocks.error }) }))

import ConfirmEmailPage from "@/app/(auth)/confirmer-adresse/page"
import { ConfirmEmailGuard } from "@/app/(dashboard)/_components/email/ConfirmEmailGuard"
import { ApiRequestError } from "@/lib/api"

const HOUR = 3_600_000
const inHours = (hours: number) => new Date(Date.now() + hours * HOUR).toISOString()

function wrap(children: React.ReactNode, searchParams = "") {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <NuqsTestingAdapter searchParams={searchParams}>{children}</NuqsTestingAdapter>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.verify.mockResolvedValue({ error: null })
  mocks.post.mockResolvedValue(undefined)
})

describe("the page of the link", () => {
  const confirm = () => userEvent.click(screen.getByRole("button", { name: "Confirmer mon adresse" }))

  it("confirms on a click, never on arrival", async () => {
    wrap(<ConfirmEmailPage />, "?jeton=t-1")
    expect(mocks.verify).not.toHaveBeenCalled()
    await confirm()
    expect(await screen.findByRole("heading", { name: "Adresse confirmée" })).toHaveFocus()
    expect(mocks.verify.mock.calls).toEqual([[{ token: "t-1" }]])
    expect(screen.getByRole("link", { name: "Ouvrir MatchCV" })).toHaveAttribute("href", "/analyser")
  })

  it("says when the link is dead", async () => {
    mocks.verify.mockResolvedValue({ error: { status: 400, code: "INVALID_VERIFICATION_LINK" } })
    wrap(<ConfirmEmailPage />, "?jeton=t-1")
    await confirm()
    expect(await screen.findByRole("heading", { name: "Ce lien ne marche plus" })).toHaveFocus()
  })

  it("says it at once when the address has no token", () => {
    wrap(<ConfirmEmailPage />)
    expect(screen.getByRole("heading", { name: "Ce lien ne marche plus" })).toBeInTheDocument()
  })

  it("lets the user try again after another failure", async () => {
    mocks.verify.mockResolvedValue({ error: { status: 502, code: "API_UNAVAILABLE" } })
    wrap(<ConfirmEmailPage />, "?jeton=t-1")
    await confirm()
    expect(await screen.findByRole("alert")).toHaveTextContent(/n'a pas pu être confirmée/)
    expect(screen.getByRole("button", { name: "Confirmer mon adresse" })).toBeEnabled()
  })
})

describe("in the application", () => {
  function show(confirm_email_by: string | null) {
    mocks.get.mockResolvedValue({ confirm_email_by })
    wrap(<ConfirmEmailGuard email="camille@example.com">Ma page</ConfirmEmailGuard>)
  }
  const banner = () => screen.findByRole("complementary", { name: "Adresse à confirmer" })

  it.each([
    [inHours(6 * 24 + 1), "dans 7 jours"],
    [inHours(1), "dans 1 jour."],
  ])("asks for the confirmation, above the page (%#)", async (limit, delay) => {
    show(limit)
    expect(await banner()).toHaveTextContent("camille@example.com")
    expect(await banner()).toHaveTextContent(delay)
    expect(screen.getByText("Ma page")).toBeInTheDocument()
  })

  it("says nothing once the address is confirmed", async () => {
    show(null)
    await waitFor(() => expect(mocks.get).toHaveBeenCalled())
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument()
    expect(screen.getByText("Ma page")).toBeInTheDocument()
  })

  it("keeps the page when the status cannot be read", async () => {
    mocks.get.mockRejectedValue(new Error("down"))
    wrap(<ConfirmEmailGuard email="camille@example.com">Ma page</ConfirmEmailGuard>)
    await waitFor(() => expect(mocks.get).toHaveBeenCalled())
    expect(screen.getByText("Ma page")).toBeInTheDocument()
  })

  it("sends another link, then checks again", async () => {
    show(inHours(48))
    const resend = within(await banner()).getByRole("button", { name: "Renvoyer le lien" })
    mocks.get.mockResolvedValue({ confirm_email_by: null })
    await userEvent.click(resend)
    expect(mocks.post).toHaveBeenCalledWith("/api/email-verification", {})
    expect(mocks.success).toHaveBeenCalledOnce()
    // Confirmed meanwhile, on the phone for example.
    await waitFor(() => expect(screen.queryByRole("complementary")).not.toBeInTheDocument())
  })

  it("says to wait after too many links", async () => {
    mocks.post.mockRejectedValue(new ApiRequestError(429, "RATE_LIMIT_EXCEEDED", "x"))
    show(inHours(48))
    await userEvent.click(within(await banner()).getByRole("button"))
    await waitFor(() => expect(mocks.error).toHaveBeenCalledWith("Trop de demandes", expect.any(String)))
  })

  it("takes the place of the page once the time is over, with a way out", async () => {
    show(inHours(-1))
    expect(await screen.findByRole("heading", { name: "Confirmez votre adresse pour continuer" })).toBeInTheDocument()
    expect(screen.queryByText("Ma page")).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole("button", { name: "Recevoir un nouveau lien" }))
    expect(mocks.post).toHaveBeenCalledOnce()
    await userEvent.click(screen.getByRole("button", { name: "Se déconnecter" }))
    expect(mocks.signOut).toHaveBeenCalledOnce()
    await userEvent.click(screen.getByRole("button", { name: "Supprimer le compte" }))
    expect(await screen.findByRole("alertdialog", { name: "Supprimer votre compte ?" })).toBeInTheDocument()
    expect(mocks.deleteUser).not.toHaveBeenCalled()
  })
})
