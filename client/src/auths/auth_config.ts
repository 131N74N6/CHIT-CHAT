import { createAuthClient } from "better-auth/client";
import { inferAdditionalFields } from "better-auth/client/plugins";

export const betterAuthClient = createAuthClient({
    baseURL: import.meta.env.VITE_BASE_API_URL,
    plugins: [inferAdditionalFields({
        user: {
            address: { type: "string", required: true },
            description: { type: "string", required: true },
            gender: { type: "string", required: true },
            image_public_id: { type: "string", required: true },
            image_filename: { type: "string", required: true },
            image_filetype: { type: "string", required: true },
            image_resource_type: { type: "string", required: true },
            name_lower: { type: "string", required: true }
        }
    })],
    fetchOptions: { credentials: "include" }
});