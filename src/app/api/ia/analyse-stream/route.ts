import { withApiSession } from "@/lib/api-session/with-api-session";
import { NextRequest, NextResponse } from "next/server";
import { analyseStreamDecoder } from "./schema";
import { ApiRequestError, apiExternal } from "@/lib/api";

export const dynamic = "force-dynamic";

export const POST = async (req: NextRequest) => {
    try {
        const body = await req.formData();


        const parsedBody = analyseStreamDecoder.temporary_analyse_input(body)
        if (!parsedBody.success) {
            return NextResponse.json({ error: "Invalid request body", details: parsedBody.error.issues }, { status: 400 });
        }

        const { job_description, cv_id, candidature_id, analyse_id } = parsedBody.data
        const formData = new FormData();
        formData.append("job_description", job_description);
        formData.append("cv_id", cv_id);
        if (candidature_id) formData.append("candidature_id", candidature_id);
        if (analyse_id) formData.append("analyse_id", analyse_id);

        const res = await withApiSession(req.headers, (options) =>
            apiExternal.multipart(`/api/v1/analyses/stream`, formData, options),
        )

        const stream = res.body;


        return new NextResponse(stream, {
            headers: {
                "Content-Type": "text/event-stream",
                "Cache-Control": "no-cache, no-transform",
                "Connection": "keep-alive",
            },
        })
    } catch (error) {
        console.error(error)
        // The API's own answer (a CV it cannot read, a candidature that is not
        // the user's...) goes through with its status and code: the client
        // tells the user what is wrong from them, not a blanket "failed".
        if (error instanceof ApiRequestError) {
            return NextResponse.json({ error: error.message, code: error.code }, { status: error.status });
        }
        return NextResponse.json({ error: "Failed to fetch analysis" }, { status: 500 });
    }
}