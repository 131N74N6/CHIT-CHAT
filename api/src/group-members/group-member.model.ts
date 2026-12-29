import z from "zod";

export const groupMemberSchema = z.object({
    data: z.object({
        id: z.string(),
        created_at: z.date({ error: "invalid created date" }),
        group_id: z.string({ error: "invalid group" }),
        group_name: z.string({ error: "invalid group name" }),
        group_profile_picture: z.string({ error: "invalid group profile picture" }),
        username: z.string({ error: "invalid username" }),
        user_id: z.string({ error: "invalid user" }),
        user_profile_picture: z.string({ error: "invalid user profile picture" }),
        updated_at: z.date({ error: "invalid updated date" })
    })
});

export type TGroupMember = z.infer<typeof groupMemberSchema>;