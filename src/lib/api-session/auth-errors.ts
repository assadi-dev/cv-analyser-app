import { APIError } from "better-auth/api"
import { ApiRequestError } from "@/lib/api"

export const isGoogleNotLinked = (error: unknown) =>
  error instanceof ApiRequestError && error.code === "GOOGLE_ACCOUNT_NOT_LINKED"

/** Turns a refusal of the API into one of better-auth, with the codes the forms know. */
export function toAuthError(error: unknown): never {
  if (error instanceof ApiRequestError) {
    switch (error.status) {
      case 400:
        throw new APIError("BAD_REQUEST", { code: error.code, message: error.message })
      case 401:
        throw new APIError("UNAUTHORIZED", { code: "INVALID_EMAIL_OR_PASSWORD", message: error.message })
      case 403:
        throw new APIError("FORBIDDEN", { code: error.code, message: error.message })
      case 409:
        throw new APIError("CONFLICT", { code: "USER_ALREADY_EXISTS", message: error.message })
      case 422:
        throw new APIError("UNPROCESSABLE_ENTITY", { code: "INVALID_ACCOUNT", message: error.message })
      case 429:
        throw new APIError("TOO_MANY_REQUESTS", {
          code: "TOO_MANY_ATTEMPTS",
          message: error.message,
          retryAfter: error.context?.retry_after,
        })
    }
  }
  console.error("[auth] the API did not answer as expected", error)
  throw new APIError("BAD_GATEWAY", { code: "API_UNAVAILABLE", message: "The accounts service did not answer" })
}
