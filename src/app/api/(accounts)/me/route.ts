import type { NextRequest } from "next/server"
import { apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"
import type { User } from "@/types"

export const dynamic = "force-dynamic"

export const GET = (req: NextRequest) => relay(req, (options) => apiExternal.get<User>("/api/v1/account/me", options))
