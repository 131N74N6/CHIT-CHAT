import multer from "multer";
import { Request } from "express";
import { ChitChatApiError } from "../errors/error.service.js";

class GroupMiddleware {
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

const groupMiddleware = new GroupMiddleware();

export default groupMiddleware;