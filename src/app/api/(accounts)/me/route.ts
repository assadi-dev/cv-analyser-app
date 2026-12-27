import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { apiExternal } from "@/lib/api"
import { sessionExpiredResponse } from "@/lib/route-session"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
    const session = await auth.api.getSession({
        headers: request.headers,
    })


    const token = session?.user?.api?.token
    const options = {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    }

    try {
        const res = await apiExternal.get<any>(`/api/v1/account/me`, options)
        return NextResponse.json(res)
    } catch (error) {
        const expired = sessionExpiredResponse(error)
        if (expired) return expired
        console.error(error)
        return NextResponse.json({ error: "Failed to fetch user account" }, { status: 500 })
    }

}