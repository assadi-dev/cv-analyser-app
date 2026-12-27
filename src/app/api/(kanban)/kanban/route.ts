import type { NextRequest } from "next/server"
import { apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"
import type { KanbanBoardResponse } from "@/types"

export const dynamic = "force-dynamic"

/**
 * Every candidature, grouped by status and in the order of the board.
 *
 * On its own path, as in the API: there, `/candidatures/kanban` would be read
 * as `/candidatures/{candidature_id}`.
 */
export const GET = (req: NextRequest) =>
  relay(req, (options) => apiExternal.get<KanbanBoardResponse>("/api/v1/kanban", options))
