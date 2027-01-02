import { Request, Response } from "express";
import groupService from "./group.service.js";
import { requireParam, requireUser } from "../auths/auth.middleware.js";
import { groupSchema } from "./group.model.js";

class GroupController {
    async changeGroup(req: Request, res: Response) {
        await groupService.changeGroup(groupSchema.shape.changeRaw.parse({
            id: req.body.id,
            group_description: req.body.group_description,
            group_name: req.body.group_name,
            group_owner_id: requireUser(req).id,
            group_profile_picture: req.file
        }));

        res.status(200).json({ 
            message: "group has been changed successfully", 
            success: true 
        });
    }

    async createGroup(req: Request, res: Response) {
        await groupService.createGroup(groupSchema.shape.addRaw.parse({
            group_description: req.body.group_description,
            group_name: req.body.group_name,
            group_owner_id: requireUser(req).id,
            group_profile_picture: req.file
        }));

        res.status(200).json({ 
            message: "new group has been created", 
            success: true
        });
    }
    
    async deleteGroup(req: Request, res: Response) {
        const chosen = groupSchema.shape.filtered.pick({ id: true, group_owner_id: true });

        await groupService.deleteGroup(chosen.parse({
            id: req.body.id,
            group_owner_id: requireUser(req).id
        }));

        res.status(200).json({ 
            message: "one group has been deleted successfully", 
            success: true
        });
    }
    
    async deleteGroupProfilePicture(req: Request, res: Response) {
        const chosen = groupSchema.shape.filtered.pick({ id: true, group_owner_id: true });

        await groupService.deleteGroupProfilePicture(chosen.parse({
            id: req.body.id,
            group_owner_id: requireUser(req).id
        }));

        res.status(200).json({ message: "old picture deleted" });
    }
    
    async showAllJoinedGroups(req: Request, res: Response) {
        const page = req.query.page;
        const limit = req.query.limit;

        const chosen = groupSchema.shape.filtered.pick({ 
            limit: true, page: true, user_id: true 
        });

        const groups = await groupService.showAllJoinedGroups(chosen.parse({
            limit: limit, page: page, user_id: requireUser(req).id
        }));

        res.status(200).json({
            data: groups,
            message: "joined group retrieved successfully",
            success: true
        });
    }
    
    async showGroupDetail(req: Request, res: Response) {
        const id = requireParam(req, "group_id");
        const groups = await groupService.showGroupDetail(id);

        res.status(200).json({
            data: groups,
            message: "group detail information retrieved successfully",
            success: true
        });
    }
}

const groupController = new GroupController();

export default groupController;
