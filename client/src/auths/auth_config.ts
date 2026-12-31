import { createAuthClient } from "better-auth/client";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { AuthServiceApi } from "../../../api/src/auths/auth.model";

export const betterAuthClient = createAuthClient({
    baseURL: import.meta.env.VITE_BASE_API_URL,
    plugins: [inferAdditionalFields<AuthServiceApi>()],
    fetchOptions: { credentials: "include" }
});