import { ApiRequestError, apiExternal } from "@/lib/api"
import { auth } from "@/lib/auth"
import { NextRequest, NextResponse } from "next/server"
import { aiProviderPreferencesBodySchema } from "../../../(preferences)/preferences/ai-provider/schema"

export const dynamic = "force-dynamic"

const PROVIDER_API_KEY_HEADER = "x-provider-api-key"

type ModelsParams = {
    provider: string
}

/**
 * Proxies GET /api/v1/models/{provider}.
 *
 * Forwards the key typed in the form (header, never the URL — URLs end up in logs)
 * and the Ollama base URL, so the list works before the settings are saved.
 */
export const GET = async (req: NextRequest, { params }: { params: Promise<ModelsParams> }) => {
    try {
        const session = await auth.api.getSession({
            headers: req.headers,
        })

        const token = session?.user?.api?.token
        if (!token) {
            return NextResponse.json(
                { error: { code: "UNAUTHORIZED", message: "Authentication required" } },
                { status: 401 }
            )
        }

        // Checked here too: the value is interpolated into the backend path.
        const parsed = aiProviderPreferencesBodySchema.shape.ai_provider.safeParse((await params).provider)
        if (!parsed.success) {
            return NextResponse.json(
                { error: { code: "BAD_REQUEST", message: "Unknown AI provider" } },
                { status: 400 }
            )
        }

        const headers: Record<string, string> = { Authorization: `Bearer ${token}` }
        const draftApiKey = req.headers.get(PROVIDER_API_KEY_HEADER)
        if (draftApiKey) headers["X-Provider-Api-Key"] = draftApiKey

        const baseUrl = req.nextUrl.searchParams.get("base_url")
        const query = baseUrl ? `?base_url=${encodeURIComponent(baseUrl)}` : ""

        const res = await apiExternal.get(`/api/v1/models/${parsed.data}${query}`, { headers })
        return NextResponse.json(res)
    } catch (error) {
        // Relay the backend's real status/message: "OpenAI rejected the API key" is
        // something the user can act on, a blanket 500 is not.
        if (error instanceof ApiRequestError) {
            return NextResponse.json({ error: { code: error.code, message: error.message } }, { status: error.status })
        }
        console.error(error)
        return NextResponse.json(
            { error: { code: "INTERNAL_ERROR", message: "Failed to fetch AI models" } },
            { status: 500 }
        )
    }
}
