import z from "zod";
import groupChatMiddleware from "./group-chat.middleware";

export const groupChatSchema = z.object({
    changeResult: z.object({
        id: z.string({ error: "invalid group chat message", }),
        group_id: z.string({ error: "invalid group", }),
        message: z.string({ error: "invalid message" }),
        sender_id: z.string({ error: "invalid sender", })
    }),

    data: z.object({
        id: z.string({ error: "invalid group chat message" }),
        created_at: z.date({ error: "invalid created date" }),
        files: z.array(
            z.object({
                file_name: z.string({ error: "invalid file name" }),
                file_type: z.string({ error: "invalid file type" }),
                public_id: z.string({ error: "invalid file" }),
                resource_type: z.string({ error: "unable to get file" }),
                url: z.string({ error: "failed to access file" })
            })
        ),

        files_total: z.number({ error: "file total is required" })
        .max(10, "maximum file total is 10"),

        group_id: z.string({ error: "invalid group", }),
        hidden_for: z.array(z.string({ error: "invalid user" })),
        sender_id: z.string({ error: "invalid sender", }),
        sender_name: z.string({ error: "invalid sender name" }),
        message: z.string({ error: "invalid message" }),
        updated_at: z.date({ error: "invalid updated date" })
    }),
    
    filtered: z.object({
        group_id: z.string({ error: "invalid group" }),

        limit: z.number({ error: "data limit is required" })
        .max(54, "maximum message each page is 54")
        .min(52, "minimum message each page is 52"),

        message_ids: z.array(z.string({ error: "invalid group chat message" })),
        
        page: z.number({ error: "data page is required" })
        .min(1, "message page must start from 1"),

        sender_id: z.string({ error: "invalid sender" }),
    }),

    sendResult: z.object({
        files: z.array(
            z.object({
                file_name: z.string({ error: "invalid file name" }),
                file_type: z.string({ error: "invalid file type" }),
                public_id: z.string({ error: "invalid file" }),
                resource_type: z.string({ error: "unable to get file" }),
                url: z.string({ error: "failed to access file" })
            })
        ),
        
        files_total: z.number({ error: "file total is required" })
        .max(10, "maximum file total is 10"),

        group_id: z.string({ error: "invalid group", }),
        message: z.string({ error: "invalid message" }),
        sender_id: z.string({ error: "invalid sender", })
    }),

    sendRaw: z.object({
        files: z.optional(z.array(
            z.custom<Express.Multer.File>((file) => {
                return !!file && typeof file === "object" && "mimetype" in file && "buffer" in file
            }, { error: "file is required" })
            .refine((file) => file.size > groupChatMiddleware.maxFileSize, "maximum file size is 8 MB")
            .refine((file) => groupChatMiddleware.acceptedFileType.includes(file.mimetype.split("/")[0]), "unsupported file type")
        )),
        group_id: z.string({ error: "invalid group" }),
        message: z.string({ error: "invalid message" }),
        sender_id: z.string({ error: "invalid sender" })
    })
});

export type TGroupChat = {
    hiddenCount: {
        chat: z.infer<typeof groupChatSchema>["data"];
        memberIds: Set<string>;
        senderId: string;
    }
    ExecuteDeleteProccess: {
        chats: z.infer<typeof groupChatSchema>["data"][];
        senderId: string;
        memberIds: Set<string>;
    }
    ExecuteDeleteGroupMessage: {
        chatsToDeletePermanently: z.infer<typeof groupChatSchema>["data"][];
        chatsToDeleteTemporarily: z.infer<typeof groupChatSchema>["data"][];
        chatsToHide: z.infer<typeof groupChatSchema>["data"][];
        senderId: string;
    }
    ExecuteDeleteGroupMedia: {
        chats: z.infer<typeof groupChatSchema>["data"][]; 
        deleteFn: (ids: string[]) => Promise<void>;
        operations: Promise<unknown>[];
    }
    schema: z.infer<typeof groupChatSchema>;
}