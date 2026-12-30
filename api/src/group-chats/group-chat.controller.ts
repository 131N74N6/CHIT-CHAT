import { Request, Response } from "express";
import { ChitChatApiError } from "../errors/error.service";
import groupChatService from "./group-chat.service";
import { groupChatSchema } from "./group-chat.model";

class GroupChatController {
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
    
    async changeChosenMessage(req: Request, res: Response) {
        await groupChatService.changeChosenMessage(groupChatSchema.shape.changeResult.parse({
            id: req.body.id,
            group_id: req.body.group_id,
            message: req.body.message,
            sender_id: this.requireUser(req).id
        }))
    
        res.status(200).json({ 
            message: "message changed successfully", 
            success: true 
        });
    }

    async clearAllMessages(req: Request, res: Response) {
        const chosen = groupChatSchema.shape.filtered.pick({
            group_id: true, sender_id: true
        });

        await groupChatService.clearAllMessages(chosen.parse({
            group_id: req.body.group_id,
            sender_id: this.requireUser(req).id
        }));

        res.status(200).json({ 
            message: "all group messages has cleared successfully", 
            success: true 
        });
    }
    
    async clearChosenMessages(req: Request, res: Response) {
        const chosen = groupChatSchema.shape.filtered.pick({
            group_id: true, message_ids: true, sender_id: true
        });

        await groupChatService.clearChosenMessages(chosen.parse({
            group_id: req.body.group_id,
            message_ids: req.body.message_ids,
            sender_id: this.requireUser(req).id
        }));

        res.status(200).json({ 
            message: "chosen group messages has cleared successfully", 
            success: true 
        });
    }
    
    async deleteAllMessages(req: Request, res: Response) {
        const chosen = groupChatSchema.shape.filtered.pick({
            group_id: true, sender_id: true
        });

        await groupChatService.deleteAllMessages(chosen.parse({
            group_id: req.body.group_id,
            sender_id: this.requireUser(req).id
        }));

        res.status(200).json({ 
            message: "all group messages has deleted successfully", 
            success: true 
        });
    }
    
    async deleteChosenMessages(req: Request, res: Response) {
        const chosen = groupChatSchema.shape.filtered.pick({
            group_id: true, message_ids: true, sender_id: true
        });

        await groupChatService.deleteChosenMessages(chosen.parse({
            group_id: req.body.group_id,
            message_ids: req.body.message_ids,
            sender_id: this.requireUser(req).id
        }));

        res.status(200).json({ 
            message: "chosen group messages has deleted successfully", 
            success: true 
        });
    }
    
    async sendMessage(req: Request, res: Response) {
        await groupChatService.sendMessage(groupChatSchema.shape.sendRaw.parse({
            files: req.file,
            group_id: req.body.group_id,
            message: req.body.message,
            sender_id: this.requireUser(req).id
        }));

        res.status(200).json({ 
            message: "new message for group has added", 
            success: true
        });
    }
    
    async showAllMessages(req: Request, res: Response) {
        const chosen = groupChatSchema.shape.filtered.pick({
            group_id: true, limit: true, page: true, sender_id: true
        });

        const limit = parseInt(req.query.limit as string);
        const page = parseInt(req.query.page as string);

        const groupChats = await groupChatService.showAllMessages(chosen.parse({
            group_id: this.requireParam(req, "group_id"),
            limit: limit,
            page: page,
            sender_id: this.requireUser(req).id
        }));

        res.status(200).json({ 
            data: groupChats, 
            message: "group chat retrieved successfully", 
            success: true 
        });
    }
    
    async showAllMediaInClickedChat(req: Request, res: Response) {
        const chatId = this.requireParam(req, "chat_id");
        const currentUser = this.requireUser(req);

        const media = await groupChatService.showUploadedFilesByMessageId(chatId, currentUser.id);
        res.status(200).json({ 
            data: media, 
            message: "group message files retrieved successfully", 
            success: true 
        });
    }
}

const groupChatController = new GroupChatController();

export default groupChatController;