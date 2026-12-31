import { queryOptions } from "@tanstack/react-query";
import { betterAuthClient } from "../auths/auth_config";
import { apiRequest } from "./api_core";

export const currentUserQueryOptions = queryOptions({
    queryKey: ["current-user"],
    retry: false,
    queryFn: async () => {
        const [sessionResponse, meResponse] = await Promise.all([
            betterAuthClient.getSession(),
            apiRequest<any>("/api/v1/users/me", { method: "GET" })
        ]);

        if (sessionResponse.error || !meResponse.data) {
            return null;
        }

        const user = meResponse.data;

        return {
            address: user.address,
            created_at: user.createdAt,
            description: user.description,
            email: user.email,
            gender: user.gender,
            group_ids: user.group_ids,
            profile_picture: {
                public_id: user.image_public_id,
                url: user.image
            },
            user_id: user._id,
            user_name: user.name,
            user_session: sessionResponse.data?.session ?? null
        };
    }
});