import { Router } from "express";
import { authMiddleware } from "../auths/auth.middleware";
import groupController from "./group.controller";
import groupMiddleware from "./group.middleware";

const groupRouters = Router();

groupRouters.delete("/", authMiddleware, groupController.deleteGroup);

groupRouters.delete("/rm-pict", authMiddleware, groupController.deleteGroupProfilePicture);

groupRouters.get("/", authMiddleware, groupController.showAllJoinedGroups);

groupRouters.get("/:group_id", authMiddleware, groupController.showGroupDetail);

groupRouters.post("/", authMiddleware, groupMiddleware.filePremission, groupController.createGroup);

groupRouters.put("/", authMiddleware, groupMiddleware.filePremission, groupController.changeGroup);

export default groupRouters;