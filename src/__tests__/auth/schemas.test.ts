import { describe, expect, it } from "vitest"
import { loginSchema, registerSchema } from "@/app/(auth)/_lib/auth.schema"
import { isValidPassword } from "@/app/(auth)/_lib/password-rules"

const VALID = {
  firstName: "Jean",
  lastName: "Dupont",
  professionalTitle: "",
  email: "jean@example.com",
  password: "Exemple2026",
  acceptTerms: true,
}

function registerError(overrides: Partial<typeof VALID>, field: keyof typeof VALID) {
  const result = registerSchema.safeParse({ ...VALID, ...overrides })
  return result.success ? undefined : result.error.flatten().fieldErrors[field]?.[0]
}

describe("registerSchema", () => {
  it("accepts a complete form, and trims what surrounds the text", () => {
    expect(registerSchema.parse({ ...VALID, firstName: " Jean ", email: " jean@example.com " })).toEqual(VALID)
  })

  it("says what is missing, field by field", () => {
    expect(registerError({ firstName: "  " }, "firstName")).toBe("Indiquez votre prénom.")
    expect(registerError({ lastName: "" }, "lastName")).toBe("Indiquez votre nom.")
    expect(registerError({ email: "jean@" }, "email")).toBe("Indiquez une adresse e-mail valide.")
    expect(registerError({ password: "court" }, "password")).toBe("Complétez le mot de passe.")
    expect(registerError({ acceptTerms: false }, "acceptTerms")).toMatch(/^Acceptez les conditions/)
  })

  it("accepts a one-letter name, and refuses one that is too long", () => {
    expect(registerError({ lastName: "O" }, "lastName")).toBeUndefined()
    expect(registerError({ lastName: "a".repeat(51) }, "lastName")).toMatch(/50 caractères/)
  })
})

describe("password rules", () => {
  it.each(["Exemple2026", "Élodie-2026"])("accepts %s", (password) => {
    expect(isValidPassword(password)).toBe(true)
  })

  it.each(["Exem202", "exemple2026", "ExempleSans"])("refuses %s", (password) => {
    expect(isValidPassword(password)).toBe(false)
  })
})

describe("loginSchema", () => {
  it("asks for a valid address and a password, whatever its strength", () => {
    expect(loginSchema.safeParse({ email: "a@example.com", password: "x", rememberMe: false }).success).toBe(true)
    expect(loginSchema.safeParse({ email: "a", password: "x", rememberMe: false }).success).toBe(false)
    expect(loginSchema.safeParse({ email: "a@example.com", password: "", rememberMe: false }).success).toBe(false)
  })
})
