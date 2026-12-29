import z from "zod";
import userChatMiddleware from "./user-chat.middleware";

export const userChatSchema = z.object({
    addRaw: z.object({
        files: z.optional(z.array(
            z.custom<Express.Multer.File>((file) => {
                return !!file && typeof file === "object" && "mimetype" in file && "buffer" in file
            }, { error: "file is required" })
            .refine((file) => file.size > userChatMiddleware.maxFileSize, "maximum file size is 8 MB")
            .refine((file) => userChatMiddleware.acceptedFileType.includes(file.mimetype.split("/")[0]), "unsupported file type")
        )),

        files_total: z.number({ error: "file total is required" })
        .max(20, "maximum file total is 10"),

        message: z.optional(z.string({ error: "invalid message" })),
        receiver_id: z.string({ error: "invalid receiver" }),
        sender_id: z.string({ error: "invalid sender" })
    }),

    addResult: z.object({
        files: z.optional(z.array(z.object({
            file_name: z.string({ error: "invalid file name" }),
            file_type: z.string({ error: "invalid file type" }),
            public_id: z.string({ error: "failed to get file" }),
            resource_type: z.string({ error: "invalid file" }),
            url: z.string({ error: "failed to access file" })
        }))),
        
        files_total: z.number({ error: "file total is required" })
        .max(20, "maximum file total is 10"),

        message: z.optional(z.string({ error: "invalid message" })),
        receiver_id: z.string({ error: "invalid receiver" }),
        sender_id: z.string({ error: "invalid sender" })
    }),

    changeResult: z.object({
        id: z.string({ error: "invalid message data" }),
        message: z.string({ error: "invalid message" }),
        receiver_id: z.string({ error: "invalid receiver" }),
        sender_id: z.string({ error: "invalid sender" })
    }),

    data: z.object({
        id: z.string({ error: "invalid message" }),
        created_at: z.date({ error: "invalid created date" }),
        
        files: z.optional(z.array(z.object({
            file_name: z.string({ error: "invalid file name" }),
            file_type: z.string({ error: "invalid file type" }),
            public_id: z.string({ error: "failed to get file" }),
            resource_type: z.string({ error: "invalid file" }),
            url: z.string({ error: "failed to access file" })
        }))),

        files_total: z.number({ error: "file total is required" })
        .max(20, "maximum file total is 10"),
        
        hidden_for: z.array(z.string({ error: "invalid user" })),
        message: z.optional(z.string({ error: "invalid message" })),
        receiver_id: z.string({ error: "invalid receiver" }),
        sender_id: z.string({ error: "invalid sender" }),
        updated_at: z.date({ error: "invalid updated date" }),
    }),

    filtered: z.object({
        message_ids: z.array(z.string({ error: "invalid messages" })),

        limit: z
        .number({ error: "page is required" })
        .max(54, "maximum message each page is 54")
        .min(52, "maximum message each page is 54 and the minimum message each page is 52"),

        page: z
        .number({ error: "page is required" })
        .max(1, "maximum message page is only 1")
        .min(1, "minimum message page is only 1"),

        receiver_id: z.string({ error: "invalid receiver" }),
        sender_id: z.string({ error: "invalid sender" })
    }),
});

export type TUserChat = {
    schema: z.infer<typeof userChatSchema>;
    ExecuteDeleteProccess: {
        chats: z.infer<typeof userChatSchema>["data"][];
        receiverId: string;
        senderId: string;
    }
    ExecuteDelete: {
        chatsToDeletePermanently: z.infer<typeof userChatSchema>["data"][];
        chatsToDeleteTemporarily: z.infer<typeof userChatSchema>["data"][];
        chatsToHide: z.infer<typeof userChatSchema>["data"][];
        senderId: string;
    }
    ExecuteMediaDelete: {
        chats: z.infer<typeof userChatSchema>["data"][]; 
        deleteFn: (ids: string[]) => Promise<void>;
        operations: Promise<unknown>[];
    }
}