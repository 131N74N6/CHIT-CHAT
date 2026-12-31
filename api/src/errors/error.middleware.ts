import { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { ChitChatApiError, formatZodError } from "./error.service.js";

class ErrorMiddleware {
    handler: ErrorRequestHandler = (error, _req, res, next) => {
        if (res.headersSent) return next(error);

        if (error instanceof ZodError) {
            const format = formatZodError(error);
            return res.status(400).json({ 
                message: format.message, 
                status: false 
            });
        }

        if (error instanceof ChitChatApiError) {
            return res.status(error.statusCode).json({ 
                message: error.message, 
                status: false 
            });
        }

        if (error && typeof error.http_code === "number") {
            return res.status(502).json({
                message: `media storage error: ${error.message}`,
                success: false
            });
        }

        if (error && error.type === "entity.parse.failed") {
            return res.status(400).json({
                message: "invalid json body",
                success: false
            });
        }

        console.error("[unhandled error]", error);
        return res.status(500).json({
            success: false,
            message: process.env.NODE_ENV === "production" ? "something went wrong" : (error?.message ?? "something went wrong")
        });
    }

    notFoundHanlder: RequestHandler = (req, res) => {
        res.status(404).json({
            message: `route ${req.method} ${req.originalUrl} not found`,
            success: false
        });
    }
}

const errorMiddleware = new ErrorMiddleware();

export default errorMiddleware;