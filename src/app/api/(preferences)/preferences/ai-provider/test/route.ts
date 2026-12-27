import { apiExternal, ApiRequestError } from "@/lib/api";
import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { aiProviderPreferencesValidator } from "../schema";

// With settings in the body, the backend tests them and saves nothing.
// Without, it tests the settings already saved.
export async function POST(req: NextRequest) {
    try {
        const session = await auth.api.getSession({
            headers: req.headers,
        })

        const token = session?.user?.api?.token
        const options = {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        }

        const body = await req.json().catch(() => null)
        const isDraft = body !== null && Object.keys(body).length > 0
        const draft = isDraft ? aiProviderPreferencesValidator.body(body) : null
        if (draft && !draft.success) {
            return NextResponse.json({ error: { code: "BAD_REQUEST", message: "Invalid AI settings" } }, { status: 400 })
        }

        const res = await apiExternal.post(`/api/v1/preferences/ai-provider/test`, draft?.data ?? null, options)
        return NextResponse.json(res);
    } catch (error) {
        // Relay the backend's real status/message instead of a blanket 500 —
        // this endpoint's failures (e.g. "AI preferences not found") are
        // legitimate, diagnosable errors, not just transport failures.
        if (error instanceof ApiRequestError) {
            return NextResponse.json({ error: { code: error.code, message: error.message } }, { status: error.status });
        }
        return NextResponse.json({ error: "Failed to test AI provider" }, { status: 500 });
    }
}
