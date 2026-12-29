import { Request, Response, NextFunction } from "express";
import { fromNodeHeaders } from "better-auth/node";
import authService from "./auth.service";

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
            message: "Unauthorized: Sesi tidak valid atau sudah kedaluwarsa.",
        });
        }

        req.user = session.user;
        req.session = session.session;

        next();
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Terjadi kesalahan saat memverifikasi sesi.",
        });
    }
};
