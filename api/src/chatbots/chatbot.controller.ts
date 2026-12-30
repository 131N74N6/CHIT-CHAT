import { Request, Response } from "express";
import { ChitChatApiError } from "../errors/error.service";
import chatBotService from "./chatbot.service";
import { chatBotSchema } from "./chatbot.model";

class ChatBotController {
    async deleteAllMessages(req: Request, res: Response) {
        await chatBotService.deleteAllMessages(this.requireUser(req).id);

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
            user_id: this.requireUser(req).id
        }));

        res.status(200).json({ 
            data: question,
            message: "your question has been accepted",
            success: true
        });
    }

    private requireUser(req: Request) {
        const user = req.user;
        if (!user) throw new ChitChatApiError(401, "you are unauthorized");
        return user;
    }
    
    async showAllChatBotResults(req: Request, res: Response) {
        const page = parseInt(req.query.page as string);
        const limit = parseInt(req.query.limit as string);

        const messages = await chatBotService.showAllChatBotResults({
            limit: limit, page: page, user_id: this.requireUser(req).id
        });

        res.status(200).json({ 
            data: messages,
            message: "all messages with bot has been retrieved successfully",
            success: true
        });
    }
}

const chatBotController = new ChatBotController();

export default chatBotController;
