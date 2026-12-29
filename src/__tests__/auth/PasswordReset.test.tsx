import { beforeEach, describe, expect, it, vi } from "vitest"
import type { ReactElement } from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { NuqsTestingAdapter } from "nuqs/adapters/testing"

const { forgot, reset, signOut } = vi.hoisted(() => ({ forgot: vi.fn(), reset: vi.fn(), signOut: vi.fn() }))
vi.mock("@/lib/auth-client", () => ({ forgotPassword: { api: forgot }, resetPassword: { api: reset }, signOut }))

import ForgotPasswordPage from "@/app/(auth)/mot-de-passe-oublie/page"
import ResetPasswordPage from "@/app/(auth)/nouveau-mot-de-passe/page"

function show(page: ReactElement, searchParams = "") {
  render(<NuqsTestingAdapter searchParams={searchParams}>{page}</NuqsTestingAdapter>)
}

beforeEach(() => {
  vi.clearAllMocks()
  for (const call of [forgot, reset, signOut]) call.mockResolvedValue({ error: null })
})

describe("asking for a link", () => {
  async function ask(address = "camille@example.com") {
    if (address) await userEvent.type(screen.getByLabelText("Adresse e-mail"), address)
    await userEvent.click(screen.getByRole("button", { name: "Recevoir le lien" }))
  }

  it("never says whether the account exists", async () => {
    show(<ForgotPasswordPage />)
    await ask()
    const title = await screen.findByRole("heading", { name: "Regardez vos e-mails" })
    expect(title).toHaveFocus()
    expect(forgot).toHaveBeenCalledWith({ email: "camille@example.com" })
    expect(screen.getByText(/^Si un compte existe pour/)).toHaveTextContent("camille@example.com")
    expect(screen.getByText(/Vous vous connectez avec Google/)).toBeInTheDocument()
  })

  it("lets the address be corrected", async () => {
    show(<ForgotPasswordPage />)
    await ask("camile@example.com")
    await userEvent.click(await screen.findByRole("button", { name: "Changer d'adresse" }))
    expect(screen.getByLabelText("Adresse e-mail")).toHaveValue("camile@example.com")
  })

  it("asks for a valid address", async () => {
    show(<ForgotPasswordPage />)
    await ask("")
    expect(screen.getByLabelText("Adresse e-mail")).toHaveAccessibleDescription("Indiquez une adresse e-mail valide.")
    expect(forgot).not.toHaveBeenCalled()
  })

  it.each([
    [{ status: 429, code: "TOO_MANY_ATTEMPTS", retryAfter: 601 }, /Patientez 11 minutes/],
    [{ status: 502, code: "API_UNAVAILABLE" }, /n'a pas pu être envoyée/],
    [{}, /Le serveur ne répond pas/],
  ])("does not pretend the request was sent (%o)", async (error, message) => {
    forgot.mockResolvedValue({ error })
    show(<ForgotPasswordPage />)
    await ask()
    const alert = await screen.findByRole("alert")
    expect(alert).toHaveTextContent(message)
    expect(alert).toHaveFocus()
  })
})

describe("choosing the new password", () => {
  async function choose(password = "Nouveau2026") {
    await userEvent.type(screen.getByLabelText("Mot de passe"), password)
    await userEvent.click(screen.getByRole("button", { name: "Changer le mot de passe" }))
  }

  it("changes it, then leaves this browser signed out", async () => {
    show(<ResetPasswordPage />, "?jeton=t-1")
    await choose()
    expect(await screen.findByRole("heading", { name: "Mot de passe modifié" })).toHaveFocus()
    expect(reset).toHaveBeenCalledWith({ token: "t-1", password: "Nouveau2026" })
    expect(signOut).toHaveBeenCalledOnce()
    expect(screen.getByRole("link", { name: "Se connecter" })).toHaveAttribute("href", "/login")
  })

  it("follows the rules of the sign-up form", async () => {
    show(<ResetPasswordPage />, "?jeton=t-1")
    await choose("nouveau")
    await waitFor(() => expect(screen.getByLabelText("Mot de passe")).toBeInvalid())
    expect(screen.getByText("Complétez le mot de passe.")).toBeInTheDocument()
    expect(reset).not.toHaveBeenCalled()
  })

  it("offers another link when this one is dead", async () => {
    reset.mockResolvedValue({ error: { status: 400, code: "INVALID_RESET_LINK" } })
    show(<ResetPasswordPage />, "?jeton=t-1")
    await choose()
    expect(await screen.findByRole("heading", { name: "Ce lien ne marche plus" })).toHaveFocus()
    expect(screen.getByRole("link", { name: "Demander un nouveau lien" })).toHaveAttribute("href", "/mot-de-passe-oublie")
    expect(signOut).not.toHaveBeenCalled()
  })

  it("says it at once when the address has no token", () => {
    show(<ResetPasswordPage />)
    expect(screen.getByRole("heading", { name: "Ce lien ne marche plus" })).toBeInTheDocument()
  })

  it("keeps the form after another failure", async () => {
    reset.mockResolvedValue({ error: { status: 502, code: "API_UNAVAILABLE" } })
    show(<ResetPasswordPage />, "?jeton=t-1")
    await choose()
    expect(await screen.findByRole("alert")).toHaveTextContent(/n'a pas pu être modifié/)
    expect(screen.getByRole("button", { name: "Changer le mot de passe" })).toBeEnabled()
  })
})
