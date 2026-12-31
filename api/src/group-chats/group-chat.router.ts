import { Router } from "express";
import { authMiddleware } from "../auths/auth.middleware.js";
import groupChatController from "./group-chat.controller.js";
import groupChatMiddleware from "./group-chat.middleware.js";

const groupChatsRouters = Router();

groupChatsRouters.delete("/clears-all", authMiddleware, groupChatController.clearAllMessages)

groupChatsRouters.delete("/clear-chosen", authMiddleware, groupChatController.clearChosenMessages);

groupChatsRouters.delete("/rm-all", authMiddleware, groupChatController.deleteAllMessages);

groupChatsRouters.delete("/rm-chosen", authMiddleware, groupChatController.deleteChosenMessages);

groupChatsRouters.get("/media/:chat_id", authMiddleware, groupChatController.showAllMediaInClickedChat);

groupChatsRouters.get("/:group_id", authMiddleware, groupChatController.showAllMessages);

groupChatsRouters.post("/", authMiddleware, groupChatMiddleware.filePremission, groupChatController.sendMessage);

groupChatsRouters.put("/", authMiddleware, groupChatController.changeChosenMessage);

export default groupChatsRouters;