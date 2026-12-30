import { beforeEach, describe, expect, it, vi } from "vitest"
import type { ReactElement } from "react"
import { cleanup, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { NuqsTestingAdapter } from "nuqs/adapters/testing"

const { signInApi, signInSocial, signUpApi, replace, toastError } = vi.hoisted(() => ({
  signInApi: vi.fn(),
  signInSocial: vi.fn(),
  signUpApi: vi.fn(),
  replace: vi.fn(),
  toastError: vi.fn(),
}))
// Node 26 ships its own localStorage, undefined without a file, which hides jsdom's.
// Hoisted: the store reads it when it is imported.
const { stored } = vi.hoisted(() => {
  const stored = new Map<string, string>()
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => stored.get(key) ?? null,
      setItem: (key: string, value: string) => void stored.set(key, value),
      removeItem: (key: string) => void stored.delete(key),
    },
  })
  return { stored }
})
vi.mock("@/lib/auth-client", () => ({
  signIn: { api: signInApi, social: signInSocial },
  signUp: { api: signUpApi },
}))
vi.mock("@/hooks/useToast", () => ({ useToast: () => ({ success: vi.fn(), error: toastError }) }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }), usePathname: () => "/login" }))

import LoginPage from "@/app/(auth)/login/page"
import RegisterPage from "@/app/(auth)/register/page"
import { useRememberMeStore } from "@/store/rememberMe.store"

function show(page: ReactElement, searchParams = "") {
  render(<NuqsTestingAdapter searchParams={searchParams}>{page}</NuqsTestingAdapter>)
}

const email = () => screen.getByLabelText("Adresse e-mail")
const password = () => screen.getByLabelText("Mot de passe")

beforeEach(() => {
  vi.clearAllMocks()
  stored.clear()
  useRememberMeStore.setState({ rememberMe: false })
  signInApi.mockResolvedValue({ error: null })
  signInSocial.mockResolvedValue({ error: null })
  signUpApi.mockResolvedValue({ error: null })
})

describe("login", () => {
  async function send() {
    await userEvent.type(email(), "camille@example.com")
    await userEvent.type(password(), "Exemple2026")
    await userEvent.click(screen.getByRole("button", { name: "Se connecter" }))
  }

  it("offers Google, the e-mail and a way out of a forgotten password", () => {
    show(<LoginPage />)
    expect(screen.getByRole("button", { name: "Continuer avec Google" })).toBeInTheDocument()
    expect(screen.queryByText(/linkedin/i)).not.toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Mot de passe oublié ?" })).toHaveAttribute("href", "/mot-de-passe-oublie")
  })

  it("signs in, then opens the page asked for", async () => {
    show(<LoginPage />, "?redirectTo=/candidatures")
    await userEvent.click(screen.getByRole("checkbox", { name: "Rester connecté" }))
    await send()
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/candidatures"))
    expect(signInApi).toHaveBeenCalledWith({ email: "camille@example.com", password: "Exemple2026", rememberMe: true })
  })

  it("never leaves for another site", async () => {
    show(<LoginPage />, "?redirectTo=https://evil.example")
    await send()
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/analyser"))
  })

  it("remembers the choice to stay signed in", async () => {
    show(<LoginPage />)
    await userEvent.click(screen.getByText("Rester connecté"))
    await send()
    await waitFor(() => expect(replace).toHaveBeenCalled())
    cleanup()
    show(<LoginPage />)
    expect(screen.getByRole("checkbox", { name: "Rester connecté" })).toBeChecked()
  })

  it("names each field to correct and goes to the first", async () => {
    show(<LoginPage />)
    await userEvent.click(screen.getByRole("button", { name: "Se connecter" }))
    await waitFor(() => expect(email()).toHaveFocus())
    expect(email()).toHaveAccessibleDescription("Indiquez une adresse e-mail valide.")
    expect(email()).toBeInvalid()
    expect(password()).toHaveAccessibleDescription("Indiquez votre mot de passe.")
    expect(signInApi).not.toHaveBeenCalled()
  })

  it("does not say which of the two is wrong, and keeps the address", async () => {
    signInApi.mockResolvedValue({ error: { status: 401, code: "INVALID_EMAIL_OR_PASSWORD" } })
    show(<LoginPage />)
    await send()
    const alert = await screen.findByRole("alert")
    expect(alert).toHaveTextContent("Adresse e-mail ou mot de passe incorrect.")
    expect(alert).toHaveFocus()
    expect(email()).toHaveValue("camille@example.com")
    expect(password()).toHaveValue("")
  })

  it("does not blame the password when the server is down", async () => {
    signInApi.mockRejectedValue(new TypeError("Failed to fetch"))
    show(<LoginPage />)
    await send()
    expect(await screen.findByRole("alert")).toHaveTextContent(/Le serveur ne répond pas/)
  })

  it("explains an expired session", () => {
    show(<LoginPage />, "?session=expiree")
    expect(screen.getByRole("status")).toHaveTextContent("Votre session a expiré.")
  })

  it("words Google's errors, and never shows the text of the URL", () => {
    show(<LoginPage />, "?error=Appelez+le+0800")
    expect(screen.getByRole("alert")).toHaveTextContent("La connexion avec Google a échoué. Réessayez.")
    expect(screen.queryByText(/0800/)).not.toBeInTheDocument()
  })

  it("sends a new Google account to the dashboard", async () => {
    show(<LoginPage />)
    await userEvent.click(screen.getByRole("button", { name: "Continuer avec Google" }))
    expect(signInSocial).toHaveBeenCalledWith({
      provider: "google",
      callbackURL: "/analyser",
      newUserCallbackURL: "/dashboard",
      errorCallbackURL: "/login",
    })
  })
})

describe("registration", () => {
  const terms = () => screen.getByRole("checkbox", { name: /J'accepte les conditions d'utilisation.* et la politique de confidentialité/ })
  const submit = () => screen.getByRole("button", { name: "Créer mon compte" })
  const next = () => screen.getByRole("button", { name: "Suivant" })
  const rule = (label: string) => screen.getByText(label)

  async function identify() {
    await userEvent.type(screen.getByLabelText("Prénom"), "Marie Claire")
    await userEvent.type(screen.getByLabelText("Nom"), "Du Pont")
  }

  /** Past the first step, to the address and the password. */
  async function reachAccount() {
    await identify()
    await userEvent.click(next())
    await screen.findByLabelText("Adresse e-mail")
  }

  async function fill() {
    await reachAccount()
    await userEvent.type(email(), "marie@example.com")
    await userEvent.type(password(), "Exemple2026")
    terms().focus()
    await userEvent.keyboard(" ")
  }

  it("creates the account from the keyboard alone, then opens the dashboard", async () => {
    show(<RegisterPage />)
    await fill()
    expect(terms()).toBeChecked()
    await userEvent.type(email(), "{Enter}")
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/dashboard"))
    expect(signUpApi).toHaveBeenCalledWith({
      email: "marie@example.com", password: "Exemple2026", firstName: "Marie Claire", lastName: "Du Pont", professionalTitle: "",
    })
  })

  it("asks who one is first, then for the account", async () => {
    show(<RegisterPage />)
    expect(screen.queryByLabelText("Adresse e-mail")).not.toBeInTheDocument()
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument()
    expect(screen.getByLabelText("Prénom")).not.toHaveFocus()

    await identify()
    await userEvent.type(screen.getByLabelText("Métier (facultatif)"), "Développeuse{Enter}")
    await waitFor(() => expect(email()).toHaveFocus())
    expect(screen.queryByLabelText("Prénom")).not.toBeInTheDocument()
    expect(signUpApi).not.toHaveBeenCalled()

    await userEvent.type(email(), "marie@example.com")
    await userEvent.click(screen.getByRole("button", { name: "Retour" }))
    expect(await screen.findByLabelText("Métier (facultatif)")).toHaveValue("Développeuse")
    await userEvent.click(next())
    expect(await screen.findByLabelText("Adresse e-mail")).toHaveValue("marie@example.com")

    await userEvent.type(password(), "Exemple2026")
    await userEvent.click(terms())
    await userEvent.click(submit())
    await waitFor(() => expect(signUpApi).toHaveBeenCalledWith(expect.objectContaining({ professionalTitle: "Développeuse" })))
  })

  it("ticks the rules as the password is typed", async () => {
    show(<RegisterPage />)
    await reachAccount()
    await userEvent.type(password(), "Exemple")
    expect(rule("Une majuscule")).toHaveAttribute("data-met", "true")
    expect(rule("Un chiffre")).toHaveAttribute("data-met", "false")
    expect(rule("8 caractères")).toHaveAttribute("data-met", "false")
    await userEvent.type(password(), "1")
    expect(rule("Un chiffre")).toHaveAttribute("data-met", "true")
    expect(rule("8 caractères")).toHaveAttribute("data-met", "true")
    expect(password()).toHaveAccessibleDescription(/Le mot de passe doit contenir : 8 caractères ?, respecté/)
  })

  it("puts every error under its field, step by step, and the focus on the first", async () => {
    show(<RegisterPage />)
    await userEvent.click(next())
    await waitFor(() => expect(screen.getByLabelText("Prénom")).toHaveFocus())
    for (const message of ["Indiquez votre prénom.", "Indiquez votre nom."]) {
      expect(screen.getByText(message)).toBeInTheDocument()
    }

    await reachAccount()
    // Nothing is said of the second step before it was tried.
    expect(screen.queryByText("Indiquez une adresse e-mail valide.")).not.toBeInTheDocument()
    await userEvent.click(submit())
    await waitFor(() => expect(email()).toHaveFocus())
    for (const message of [
      "Indiquez une adresse e-mail valide.", "Complétez le mot de passe.", "Acceptez les conditions pour créer votre compte.",
    ]) expect(screen.getByText(message)).toBeInTheDocument()
    expect(signUpApi).not.toHaveBeenCalled()
  })

  it("goes to the terms when they are all that is missing", async () => {
    show(<RegisterPage />)
    await fill()
    await userEvent.click(terms())
    await userEvent.click(submit())
    await waitFor(() => expect(terms()).toHaveFocus())
  })

  it("ticks the box from its text, but not from its links", async () => {
    show(<RegisterPage />)
    await reachAccount()
    await userEvent.click(screen.getByText("J'accepte les"))
    expect(terms()).toBeChecked()
    const link = screen.getByRole("link", { name: /conditions d'utilisation/ })
    link.addEventListener("click", (event) => event.preventDefault())
    await userEvent.click(link)
    expect(terms()).toBeChecked()
    expect(link).toHaveAttribute("href", "/conditions")
    expect(screen.getByRole("link", { name: /politique de confidentialité/ })).toHaveAttribute("href", "/confidentialite")
  })

  it("leads to the login page when the address is taken", async () => {
    signUpApi.mockResolvedValue({ error: { status: 409, code: "USER_ALREADY_EXISTS" } })
    show(<RegisterPage />)
    await fill()
    await userEvent.click(submit())
    const alert = await screen.findByRole("alert")
    expect(alert).toHaveTextContent("Un compte existe déjà avec cette adresse.")
    expect(within(alert).getByRole("link", { name: "Se connecter" })).toHaveAttribute("href", "/login")
  })

  it.each([
    [{ status: 422, code: "INVALID_ACCOUNT" }, /n'a pas pu être créé/],
    [{ status: 500 }, /n'a pas pu être créé/],
    [{ status: 429 }, /Trop d'essais. Patientez une minute/],
    [{ status: 429, code: "TOO_MANY_ATTEMPTS", retryAfter: 601 }, /Trop d'essais. Patientez 11 minutes/],
  ])("does not mistake another error for a taken address (%o)", async (error, message) => {
    signUpApi.mockResolvedValue({ error })
    show(<RegisterPage />)
    await fill()
    await userEvent.click(submit())
    const alert = await screen.findByRole("alert")
    expect(alert).toHaveTextContent(message)
    expect(alert).not.toHaveTextContent(/existe déjà/)
  })
})
