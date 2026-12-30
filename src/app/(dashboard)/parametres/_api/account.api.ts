import { api } from "@/lib/api"
import { authClient } from "@/lib/auth-client"

export const SIGN_IN_METHODS_QUERY_KEY = "sign-in-methods"

/** How the user signs in: "credential" for an address and a password, else the name of a provider. */
export async function fetchSignInMethods(): Promise<string[]> {
  const { data, error } = await authClient.listAccounts()
  if (error) throw new Error(error.message ?? "Sign-in methods unavailable")
  return data.map(({ providerId }) => providerId)
}

export const clearCandidatures = () => api.delete<unknown>("/api/candidature/all")
