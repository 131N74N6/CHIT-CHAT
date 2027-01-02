import z from "zod";

export const userSchema = z.object({
    changeRaw: z.object({
        id: z.string({ error: "invalid user" }),
        address: z.optional(z.string({ error: "invalid address" })),
        description: z.optional(z.string({ error: "invalid description" })),
        gender: z.optional(z.string({ error: "invalid gender" })),

        name: z.string({ error: "invalid username" })
        .min(1, "username is required"),

        image: z.optional(
            z.custom<Express.Multer.File>((file) => {
                return !!file && typeof file === "object" && "mimetype" in file && "buffer" in file
            }, { error: "file is required" })
            .refine((file) => file.size > (8 * 1024 * 1024), "maximum file size is 8 MB")
            .refine((file) => file.mimetype.includes("image"), "unsupported file type")
        )
    }),
    
    changeResult: z.object({
        id: z.string({ error: "invalid data" }),
        address: z.optional(z.string({ error: "invalid address" })),
        description: z.optional(z.string({ error: "invalid description" })),
        gender: z.optional(z.string({ error: "invalid gender" })),

        name: z.string({ error: "invalid username" })
        .min(1, "username is required"),

        image: z.optional(z.string({ error: "unable to access file" })),
        image_public_id: z.optional(z.string({ error: "invalid file" })),
        image_filename: z.optional(z.string({ error: "invalid file name" })),
        image_filetype: z.optional(z.string({ error: "invalid file type" })),
        image_resource_type: z.optional(z.string({ error: "failed to get file" }))
    }),

    filtered: z.object({
        id: z.string({ error: "invalid data" })
        .min(1, "user is required"),

        limit: z.coerce
        .number({ error: "invalid user data limit" })
        .min(16, "minimum user data limit is 16")
        .max(32, "maximum user data limit is 32"),

        page: z.coerce
        .number({ error: "invalid user data page" })
        .min(1, "user data page must be start from 1"),

        name: z.optional(z.string({ error: "invalid username" }))
    })
});

export type TUser = z.infer<typeof userSchema>;