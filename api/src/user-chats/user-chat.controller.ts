import { Request, Response } from "express";
import userChatService from "./user-chat.service";
import { ChitChatApiError } from "../errors/error.service";
import { userChatSchema } from "./user-chat.model";

class UserChatController {
    private requireUser = (req: Request) => {
        const currentUser = req.user;
        if (!currentUser) throw new ChitChatApiError(401, "unauthorized, please sign in first");
        return currentUser;
    }

    private requireParam = (req: Request, name: string): string => {
        const raw = req.params[name];
        const value = Array.isArray(raw) ? raw[0] : raw;
        if (!value || !value.trim()) throw new ChitChatApiError(400, `invalid ${name}`);
        return value;
    }

    async changeMessage(req: Request, res: Response) {
        await userChatService.changeMessage(userChatSchema.shape.changeResult.parse({
            id: req.body.id,
            receiver_id: req.body.receiver_id,
            sender_id: this.requireUser(req).id,
            message: req.body.message
        }));

        res.status(200).json({ 
            message: "message changed successfully", 
            success: true 
        });
    }

    async clearAllMessages(req: Request, res: Response) {
        const chosen = userChatSchema.shape.filtered.pick({ 
            receiver_id: true, sender_id: true 
        });

        await userChatService.clearAllMessages(chosen.parse({
            receiver_id: req.body.receiver_id,
            sender_id: this.requireUser(req).id
        }));

        res.status(200).json({ 
            message: "all user messages has cleared successfully", 
            success: true 
        });
    }

    async clearChosenMessages(req: Request, res: Response) {
        const chosen = userChatSchema.shape.filtered.pick({ 
            message_ids: true, receiver_id: true, sender_id: true 
        });

        await userChatService.clearChosenMessages(chosen.parse({
            message_ids: req.body.message_ids,
            receiver_id: req.body.receiver_id,
            sender_id: this.requireUser(req).id
        }));

        res.status(200).json({ 
            message: "chosen user messages has cleared successfully", 
            success: true 
        });
    }

    async deleteAllMessages(req: Request, res: Response) {
        const chosen = userChatSchema.shape.filtered.pick({ 
            receiver_id: true, sender_id: true 
        });

        await userChatService.deleteAllMessages(chosen.parse({
            receiver_id: req.body.receiver_id,
            sender_id: this.requireUser(req).id
        }));

        res.status(200).json({ 
            message: "all user messages has deleted successfully", 
            success: true 
        });
    }

    async deleteChosenMessages(req: Request, res: Response) {
        const chosen = userChatSchema.shape.filtered.pick({ 
            message_ids: true, receiver_id: true, sender_id: true 
        });
            
        await userChatService.deleteChosenMessages(chosen.parse({
            message_ids: req.body.message_ids,
            receiver_id: req.body.receiver_id,
            sender_id: this.requireUser(req).id
        }));

        res.status(200).json({ 
            message: "chosen user messages has deleted successfully", 
            success: true 
        });
    }

    async getAllMessages(req: Request, res: Response) {
        const limit = parseInt(req.query.limit as string);
        const page = parseInt(req.query.page as string);

        const chosen = userChatSchema.shape.filtered.pick({ 
            limit: true, page: true, receiver_id: true, sender_id: true 
        });

        const chats = await userChatService.getAllMessages(chosen.parse({ 
            page: page,
            limit: limit,
            sender_id: this.requireUser(req).id, 
            receiver_id: this.requireParam(req, "receiver_id")
        }));

        res.status(200).json({ 
            data: chats,
            message: "user chat retrieved successfully", 
            success: true 
        });
    }

    async getChosenMessageFiles(req: Request, res: Response) {
        const media = await userChatService.getChosenMessageFiles(this.requireParam(req, "chat_id"));
        res.status(200).json({ 
            data: media, 
            message: "user chat files retrieved successfully", 
            success: true 
        });
    }

    async sendMessage(req: Request, res: Response) {
        await userChatService.sendMessage(userChatSchema.shape.addRaw.parse({ 
            receiver_id: req.body.receiver_id, 
            sender_id: this.requireUser(req).id, 
            files: req.file, 
            message: req.body.message 
        }));

        res.status(200).json({ 
            message: "new messages for other user added", 
            success: true 
        });
    }
}

const userChatController = new UserChatController();

export default userChatController;