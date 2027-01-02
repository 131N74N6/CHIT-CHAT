import z from "zod";
import groupMiddleware from "./group.middleware.js";

export const groupSchema = z.object({
    addRaw: z.object({
        group_description: z.string({ error: "group description" }),
        group_name: z.string({ error: "invalid group name" }),
        group_owner_id: z.string({ error: "invalid group owner" }),

        group_profile_picture: z.optional(
            z.custom<Express.Multer.File>((file) => {
                return !!file && typeof file === "object" && "mimetype" in file && "buffer" in file
            }, { error: "file is invalid" })
            .refine((file) => file.mimetype.includes("image"), "unsupported file type")
            .refine((file) => file.size > groupMiddleware.maxFileSize, "file size is too big")
        )
    }),

    addResult: z.object({
        group_description: z.string({ error: "group description" }),
        group_name: z.string({ error: "invalid group name" }),
        group_owner_id: z.string({ error: "invalid group owner" }),

        group_profile_picture: z.optional(z.object({
            file_name: z.string({ error: "invalid file name" }),
            file_type: z.string({ error: "invalid file type" }),
            public_id: z.string({ error: "failed to get file" }),
            resource_type: z.string({ error: "invalid file" }),
            url: z.string({ error: "failed to access file" })
        }))
    }),

    changeRaw: z.object({
        id: z.string({ error: "invalid group" }),
        group_description: z.optional(z.string({ error: "group description" })),
        group_name: z.string({ error: "invalid group name" }),
        group_owner_id: z.string({ error: "invalid group owner" }),

        group_profile_picture: z.optional(
            z.custom<Express.Multer.File>((file) => {
                return !!file && typeof file === "object" && "mimetype" in file && "buffer" in file
            }, { error: "file is invalid" })
            .refine((file) => file.mimetype.includes("image"), "unsupported file type")
            .refine((file) => file.size > groupMiddleware.maxFileSize, "file size is too big")
        )
    }),

    changeResult: z.object({
        id: z.string({ error: "invalid group" }),
        group_description: z.optional(z.string({ error: "group description" })),
        group_name: z.string({ error: "invalid group name" }),
        group_owner_id: z.string({ error: "invalid group owner" }),

        group_profile_picture: z.optional(z.object({
            file_name: z.string({ error: "invalid file name" }),
            file_type: z.string({ error: "invalid file type" }),
            public_id: z.string({ error: "failed to get file" }),
            resource_type: z.string({ error: "invalid file" }),
            url: z.string({ error: "failed to access file" })
        }))
    }),

    data: z.object({
        id: z.string({ error: "invalid group" }),
        created_at: z.date({ error: "invalid created date" }),
        group_description: z.string({ error: "group description" }),
        group_name: z.string({ error: "invalid group name" }),
        group_owner_id: z.string({ error: "invalid group owner" }),
        group_owner_name: z.string({ error: "invalid group owner name" }),
        group_profile_picture: z.optional(z.object({
            file_name: z.string({ error: "invalid file name" }),
            file_type: z.string({ error: "invalid file type" }),
            public_id: z.string({ error: "failed to get file" }),
            resource_type: z.string({ error: "invalid file" }),
            url: z.string({ error: "failed to access file" })
        })),
        updated_at: z.date({ error: "invalid updated date" })
    }),

    filtered: z.object({
        id: z.string({ error: "invalid group" }),
        
        group_owner_id: z.string({ error: "invalid group owner" })
        .min(1, "group owner is required"),

        limit: z.coerce.number({ error: "invalid group data limit" })
        .min(16, "minimum group data limit is 16")
        .max(32, "maximum group data limit is 32"),

        page: z.coerce.number({ error: "invalid group data page" })
        .min(1, "group data page must be start from 1"),

        user_id: z.string({ error: "invalid user" })
        .min(1, "user is required"),
    })
});

export type TGroup = {
    schema: z.infer<typeof groupSchema>;
}