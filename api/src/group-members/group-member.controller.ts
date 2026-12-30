import { Request, Response } from "express";
import { ChitChatApiError } from "../errors/error.service";
import { groupMemberSchema } from "./group-member.model";
import groupMemberService from "./group-member.service";

class GroupMemberController {
    async isGroupOwner(req: Request, res: Response) {
        const chosen = groupMemberSchema.shape.filtered.pick({ id: true, user_id: true });

        const isOwner = await groupMemberService.isGroupOwner(chosen.parse({
            id: req.body.id,
            user_id: this.requireUser(req).id
        }));

        res.status(200).json({
            data: isOwner,
            message: "group owner validation success",
            success: true
        });
    }

    async joinGroup(req: Request, res: Response) {
        const chosen = groupMemberSchema.shape.filtered.pick({ group_id: true, user_id: true });

        await groupMemberService.joinGroup(chosen.parse({
            group_id: req.body.group_id,
            user_id: this.requireUser(req).id
        }));

        res.status(200).json({
            message: "you have joined to group",
            success: true
        });
    }

    async kickMember(req: Request, res: Response) {
        const chosen = groupMemberSchema.shape.filtered.pick({
            group_id: true, id: true, user_id: true
        });

        await groupMemberService.kickMember(chosen.parse({
            id: req.body.id,
            group_id: req.body.group_id,
            user_id: this.requireUser(req).id
        }));

        res.status(200).json({ 
            message: "you have kicked from group", 
            success: true 
        });
    }

    async leftGroup(req: Request, res: Response) {
        const chosen = groupMemberSchema.shape.filtered.pick({
            group_id: true, id: true, user_id: true
        });

        await groupMemberService.leftGroup(chosen.parse({
            id: req.body.id,
            group_id: req.body.group_id,
            user_id: this.requireUser(req).id
        }));

        res.status(200).json({ 
            message: "you have left the group", 
            success: true 
        });
    }

    private requireParam(req: Request, name: string) {
        const raw = req.params[name];
        const value = Array.isArray(raw) ? raw[0] : raw;
        if (!value || !value.trim()) throw new ChitChatApiError(401, `invalid ${name}`);
        return value;
    }
    
    private requireUser(req: Request) {
        const currentUser = req.user;
        if (!currentUser) throw new ChitChatApiError(401, "unauthorized, please sign in first");
        return currentUser;
    }

    async showAllMembers(req: Request, res: Response) {
        const groupId = this.requireParam(req, "group_id");
        
        const chosen = groupMemberSchema.shape.filtered.pick({
            group_id: true, limit: true, page: true, username: true
        });

        const page = parseInt(req.query.page as string);
        const limit = parseInt(req.query.limit as string);

        const members = await groupMemberService.showAllMembers(chosen.parse({
            group_id: groupId,
            limit: limit,
            page: page,
            username: req.query.username
        }));

        res.status(200).json({
            data: members,
            message: "group member retrieved successfully",
            success: true
        });
    }
}

const groupMemberController = new GroupMemberController();

export default groupMemberController;