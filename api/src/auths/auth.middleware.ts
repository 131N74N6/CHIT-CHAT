import { Request, Response, NextFunction } from "express";
import { fromNodeHeaders } from "better-auth/node";
import authService from "./auth.service.js";
import { ChitChatApiError } from "../errors/error.service.js";

declare global {
    namespace Express {
        interface Request {
            user?: typeof authService.betterAuthConfig.$Infer.Session.user;
            session?: typeof authService.betterAuthConfig.$Infer.Session.session;
        }
    }
}

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const session = await authService.betterAuthConfig.api.getSession({
            headers: fromNodeHeaders(req.headers),
        });

        if (!session) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: invalid session or expired session",
            });
        }

        req.user = session.user;
        req.session = session.session;

        next();
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to verify login session",
        });
    }
}

export function requireParam(req: Request, name: string) {
    const raw = req.params[name];
    const value = Array.isArray(raw) ? raw[0] : raw;
    if (!value || !value.trim()) throw new ChitChatApiError(400, `invalid ${name}`);
    return value;
}

export function requireUser(req: Request) {
    const user = req.user;
    if (!user) throw new ChitChatApiError(401, "you are unauthorized");
    return user;
}