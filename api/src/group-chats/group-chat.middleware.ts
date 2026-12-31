import { Request } from "express";
import multer from "multer";
import { ChitChatApiError } from "../errors/error.service.js";

class GroupChatMiddleware {
    acceptedFileType = ["application", "image", "video"];
    maxFileSize = (8 * 1024 * 1024);
    maxFileTotal = 10;

    filePremission = multer({
        fileFilter: (_req: Request, file: Express.Multer.File, callback: multer.FileFilterCallback) => {
            if (!this.acceptedFileType.includes(file.mimetype.split("/")[0])) {
                return callback(new ChitChatApiError(400, `unsupported file type ${file.originalname}`));
            }
            callback(null, true);
        },
        limits: { fileSize: this.maxFileSize, files: this.maxFileTotal },
        storage: multer.memoryStorage(),
    }).array("files", 10);
}

const groupChatMiddleware = new GroupChatMiddleware();

export default groupChatMiddleware;