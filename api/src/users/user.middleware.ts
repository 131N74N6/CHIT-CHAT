import multer from "multer";
import { Request } from "express";
import { ChitChatApiError } from "../errors/error.service.js";

class UserMiddleware {
    maxFileSize = (6 * 1024 * 1024);

    filePremission = multer({
        fileFilter: (_req: Request, file: Express.Multer.File, callback: multer.FileFilterCallback) => {
            if (!file.mimetype.includes("image")) {
                callback(new ChitChatApiError(400, `unsupported file type: ${file.originalname}`));
            }
            callback(null, true);
        },
        limits: { fileSize: this.maxFileSize, files: 1 },
        storage: multer.memoryStorage()
    }).single("file");
}

const userMiddleware = new UserMiddleware();

export default userMiddleware;