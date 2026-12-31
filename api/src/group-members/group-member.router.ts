import { Router } from "express";
import groupMemberController from "./group-member.controller.js";
import { authMiddleware } from "../auths/auth.middleware.js";

const groupMemberRouters = Router();

groupMemberRouters.delete("/kick", authMiddleware, groupMemberController.kickMember);

groupMemberRouters.delete("/left", authMiddleware, groupMemberController.leftGroup);

groupMemberRouters.get("/is-owner/:group_id", authMiddleware, groupMemberController.isGroupOwner);

groupMemberRouters.get("/:group_id", authMiddleware, groupMemberController.showAllMembers);

groupMemberRouters.post("/", authMiddleware, groupMemberController.joinGroup);

export default groupMemberRouters;