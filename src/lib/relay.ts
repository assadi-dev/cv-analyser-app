import { NextResponse, type NextRequest } from "next/server"
import { ApiRequestError } from "@/lib/api"
import { headersStructureFromSession } from "@/lib/apiCall"
import { auth } from "@/lib/auth"
import { logError } from "@/lib/logger"

const answer = (status: number, code: string, message: string) =>
  NextResponse.json({ error: { code, message } }, { status })

const FILE_HEADERS = ["content-type", "content-disposition", "cache-control", "x-content-type-options"]

function keptHeaders(response: Response): Headers {
  const headers = new Headers()
  for (const name of FILE_HEADERS) {
    const value = response.headers.get(name)
    if (value) headers.set(name, value)
  }
  return headers
}

/**
 * Forwards a request to the API as the signed-in user. A failure keeps its
 * status: the page must tell an outage from an empty answer.
 */
export async function relay<T>(
  req: NextRequest,
  call: (options: { headers: { Authorization: string } }) => Promise<T>,
): Promise<NextResponse> {
  try {
    const session = await auth.api.getSession({ headers: req.headers })
    if (!session?.user?.api?.token) return answer(401, "UNAUTHORIZED", "Authentication required")

    const result = await call(await headersStructureFromSession(session))
    // A file goes through as it is.
    if (result instanceof Response) return new NextResponse(result.body, { headers: keptHeaders(result) })
    return result === undefined ? new NextResponse(null, { status: 204 }) : NextResponse.json(result)
  } catch (error) {
    logError(error, `relay ${req.nextUrl.pathname}`)
    if (error instanceof ApiRequestError) return answer(error.status, error.code, error.message)
    return answer(500, "INTERNAL_ERROR", "The request failed")
  }
}

/** The user's time zone, sent by the page: it decides when their weeks start. */
export function timezoneQuery(req: NextRequest): string {
  const timezone = req.nextUrl.searchParams.get("timezone")
  return timezone ? `?timezone=${encodeURIComponent(timezone)}` : ""
}
