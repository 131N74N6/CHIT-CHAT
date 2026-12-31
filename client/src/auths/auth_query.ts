import { queryOptions } from "@tanstack/react-query";
import { apiRequest } from "../cores/api_core";
import { betterAuthClient } from "./auth_config";
import type { UserDetail } from "../users/user_model";

export const currentUserQueryOptions = queryOptions({
    queryKey: ["current-user"],
    queryFn: async () => {
        const [sessionResponse, meResponse] = await Promise.all([
            betterAuthClient.getSession(),
            apiRequest<UserDetail>("/api/v1/users/me", { method: "GET" }),
        ]);

        if (sessionResponse.error || !meResponse.data) return null;

        const user = meResponse.data;

        return { 
            id: user.id,
            address: user.address, 
            created_at: user.createdAt,
            description: user.description,
            gender: user.gender, 
            image: user.image,
            image_public_id: user.image_public_id,
            name: user.name,
            user_session: sessionResponse.data?.session ?? null
        }
    },
    retry: false
});