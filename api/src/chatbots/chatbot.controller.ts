import { Request, Response } from "express";
import chatBotService from "./chatbot.service.js";
import { chatBotSchema } from "./chatbot.model.js";
import { requireUser } from "../auths/auth.middleware.js";

class ChatBotController {
    async deleteAllMessages(req: Request, res: Response) {
        await chatBotService.deleteAllMessages(requireUser(req).id);

        res.status(200).json({ 
            message: "all messages whith bot has been deleted",
            success: true
        });
    }
    
    async deleteChosenMessages(req: Request, res: Response) {
        await chatBotService.deleteChosenMessages(req.body.message_ids);

        res.status(200).json({ 
            message: "chosen messages whith bot has been deleted",
            success: true
        });
    }

    async sendQuestion(req: Request, res: Response) {
        const question = await chatBotService.sendQuestion(chatBotSchema.shape.addQuestion.parse({
            question: req.body.question,
            user_id: requireUser(req).id
        }));

        res.status(200).json({ 
            data: question,
            message: "your question has been accepted",
            success: true
        });
    }
    
    async showAllChatBotResults(req: Request, res: Response) {
        const page = req.query.page;
        const limit = req.query.limit;

        const chosen = chatBotSchema.shape.filtered.pick({
            limit: true, page: true, user_id: true
        });

        const messages = await chatBotService.showAllChatBotResults(chosen.parse({
            limit: limit, page: page, user_id: requireUser(req).id
        }));

        res.status(200).json({ 
            data: messages,
            message: "all messages with bot has been retrieved successfully",
            success: true
        });
    }
}

const chatBotController = new ChatBotController();

export default chatBotController;
