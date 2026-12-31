import { Router } from "express";
import { authMiddleware } from "../auths/auth.middleware.js";
import userChatController from "./user-chat.controller.js";
import userChatMiddleware from "./user-chat.middleware.js";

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