import z from "zod";

export const userSchema = z.object({
    change_raw: z.object({
        id: z.string({ error: "invalid user" }),
        description: z.optional(z.string({ error: "invalid description" })),
        name: z.optional(z.string({ error: "invalid username" })),
        image: z.optional(
            z.instanceof(File, { error: "file is required" })
            .refine((file) => file.size > (8 * 1024 * 1024), "maximum file size is 8 MB")
            .refine((file) => file.type.includes("image"), "unsupported file type")
        )
    }),
    
    change_result: z.object({
        id: z.string({ error: "invalid data" }),
        description: z.optional(z.string({ error: "invalid data" })),
        name: z.optional(z.string({ error: "invalid username" })),
        image: z.optional(z.string({ error: "unable to access file" })),
        image_public_id: z.optional(z.string({ error: "invalid file" })),
        image_filename: z.optional(z.string({ error: "invalid file name" })),
        image_filetype: z.optional(z.string({ error: "invalid file type" })),
        image_resource_type: z.optional(z.string({ error: "failed to get file" }))
    }),
});

export type TUser = z.infer<typeof userSchema>;