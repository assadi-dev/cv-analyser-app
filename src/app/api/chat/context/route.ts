import { apiExternal } from "@/lib/api";
import { headersStructureFromSession } from "@/lib/apiCall";
import { auth } from "@/lib/auth";
import { logError } from "@/lib/logger";
import { NextRequest, NextResponse } from "next/server";
import { sessionExpiredResponse } from "@/lib/route-session"

export const dynamic = "force-dynamic";

/**
 * Modèle d'une discussion, taille de sa fenêtre de contexte et part utilisée.
 * Sans `conversation_id`, répond pour le modèle d'une nouvelle discussion.
 */
export const GET = async (req: NextRequest) => {
    try {
        const session = await auth.api.getSession({
            headers: req.headers,
        })
        const options = await headersStructureFromSession(session)
        const conversationId = req.nextUrl.searchParams.get("conversation_id")
        const query = conversationId ? `?conversation_id=${encodeURIComponent(conversationId)}` : ""
        const res = await apiExternal.get(`/api/v1/chat/context${query}`, options)
        return NextResponse.json(res);
    } catch (error) {
        const expired = sessionExpiredResponse(error)
        if (expired) return expired
        logError(error, "api/chat/context")
        return NextResponse.json({ error: "Failed to fetch chat context" }, { status: 500 });
    }
}
