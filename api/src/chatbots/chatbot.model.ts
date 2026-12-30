import z from "zod";

export const chatBotSchema = z.object({
    addQuestion: z.object({
        question: z.string({ error: "invalid question" }),
        user_id: z.string({ error: "invalid user" })
    }),

    data: z.object({
        id: z.string({ error: "invalid bot message" }),
        created_at: z.date({ error: "invalid created date" }),
        answer: z.string({ error: "invalid answer" }),
        question: z.string({ error: "invalid question" }),
        question_id: z.string({ error: "invalid question" }),
        role: z.enum(["ai/bot", "user/human"]),
        user_id: z.string({ error: "invalid user" })
    }),

    filtered: z.object({
        limit: z.number({ error: "invalid chatbot data limit" })
        .min(28, "minimum chatbot data limit is 28")
        .max(32, "maximum chatbot data limit is 32"),

        page: z.number({ error: "invalid chatbot data page" })
        .min(1, "minimum chatbot data page is 1"),

        user_id: z.string({ error: "invalid user" })
    }),

    showAnswer: z.object({
        answer: z.string({ error: "invalid answer" }),
        question_id: z.string({ error: "invalid question" }),
        user_id: z.string({ error: "invalid user" })
    }),
});

export type TChatBot = z.infer<typeof chatBotSchema>;