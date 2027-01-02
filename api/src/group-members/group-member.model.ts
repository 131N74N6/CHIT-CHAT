import z from "zod";

export const groupMemberSchema = z.object({
    data: z.object({
        id: z.string({ error: "invalid group" }),
        created_at: z.date({ error: "invalid created date" }),
        group_id: z.string({ error: "invalid group" }),
        group_name: z.string({ error: "invalid group name" }),
        group_profile_picture: z.string({ error: "invalid group profile picture" }),
        username: z.string({ error: "invalid username" }),
        username_lower: z.string({ error: "invalid username" }),
        user_id: z.string({ error: "invalid user" }),
        user_profile_picture: z.string({ error: "invalid user profile picture" })
    }),

    filtered: z.object({
        id: z.string({ error: "invalid group" })
        .min(1, "group is required"),

        group_id: z.string({ error: "invalid group" })
        .min(1, "group is required"),

        limit: z.coerce.number({ error: "invalid group member data limit" })
        .min(18, "minimum group member data limit is 18")
        .max(36, "maximum group member data limit is 36"),

        page: z.coerce.number({ error: "invalid group member data page" })
        .min(1, "group member data page must be start from 1"),

        user_id: z.string({ error: "invalid user" }),

        username: z.optional(
            z.string({ error: "invalid username" })
            .min(1, "username is required")
        ),
    })
});

export type TGroupMember = {
    schema: z.infer<typeof groupMemberSchema>;
};