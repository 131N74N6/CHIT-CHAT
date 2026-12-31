import { Router } from "express";
import { authMiddleware } from "../auths/auth.middleware.js";
import groupController from "./group.controller.js";
import groupMiddleware from "./group.middleware.js";

const groupRouters = Router();

groupRouters.delete("/", authMiddleware, groupController.deleteGroup);

groupRouters.get("/", authMiddleware, groupController.showAllJoinedGroups);

groupRouters.get("/:group_id", authMiddleware, groupController.showGroupDetail);

groupRouters.post("/", authMiddleware, groupMiddleware.filePremission, groupController.createGroup);

groupRouters.put("/", authMiddleware, groupMiddleware.filePremission, groupController.changeGroup);

groupRouters.put("/rm-pict", authMiddleware, groupController.deleteGroupProfilePicture);

export default groupRouters;