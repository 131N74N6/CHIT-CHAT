import { Router } from "express";
import { authMiddleware } from "../auths/auth.middleware";
import chatBotController from "./chatbot.controller";

const chatBotRouters = Router();

chatBotRouters.delete("/all", authMiddleware, chatBotController.deleteAllMessages);

chatBotRouters.delete("/chosen", authMiddleware, chatBotController.deleteChosenMessages);

chatBotRouters.get("/", authMiddleware, chatBotController.showAllChatBotResults);

chatBotRouters.post("/", authMiddleware, chatBotController.sendQuestion);

export default chatBotRouters;