import { Router } from "express";
import { authMiddleware } from "../auths/auth.middleware";
import userChatController from "./user-chat.controller";
import userChatMiddleware from "./user-chat.middleware";

const userChatsRouters = Router();

userChatsRouters.delete("/clear-all", authMiddleware, userChatController.clearAllMessages);

userChatsRouters.delete("/clears-chosen", authMiddleware, userChatController.clearChosenMessages);

userChatsRouters.delete("/rm-all", authMiddleware, userChatController.deleteAllMessages);

userChatsRouters.delete("/rm-chosen", authMiddleware, userChatController.deleteChosenMessages);

userChatsRouters.get("/media/:chat_id", authMiddleware, userChatController.getChosenMessageFiles);

userChatsRouters.get("/:receiver_id", authMiddleware, userChatController.getAllMessages);

userChatsRouters.post("/", authMiddleware, userChatMiddleware.filePremission, userChatController.sendMessage);

userChatsRouters.put("/", authMiddleware, userChatController.changeMessage);

export default userChatsRouters;