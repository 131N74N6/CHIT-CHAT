import z from "zod";

export class ChitChatApiError extends Error {
    constructor(public statusCode: number, message: string) {
        super(message);
        this.name = "ChitChatApiError";
    }
}

export function formatZodError(error: z.ZodError) {
    const errors: Record<string, string[]> = {};

    for (const issue of error.issues) {
        const key = issue.path.length > 0 ? issue.path.join(".") : "root";
        (errors[key] ??= []).push(issue.message);
    }

    const message = Object.entries(errors)
    .map(([field, messages]) => `${field}: ${messages.join(", ")}`)
    .join("; ");

    return { message, errors };
}