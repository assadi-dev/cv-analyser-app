import { ApiRequestError } from "@/lib/api"
import { CustomUserSession } from "@/types"

export const headersStructureFromSession = async (session: Partial<CustomUserSession> | null) => {
    if (!session) {
        throw new ApiRequestError(401, "UNAUTHORIZED", "Authentication required")
    }
    const token = session?.user?.api?.token
    if (!token) {
        throw new Error("No token found")
    }
    const options = {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    }
    return options
}