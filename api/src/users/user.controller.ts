import { Request, Response } from "express";
import userService from "./user.service";
import { ChitChatApiError } from "../errors/error.service";
import { userSchema } from "./user.model";

class UserController {
    async changeUser(req: Request, res: Response) {
        await userService.changeUser(userSchema.shape.changeRaw.parse({
            id: this.requireUser(req).id,
            address: req.body.address,
            description: req.body.description,
            gender: req.body.gender,
            image: req.file,
            name: req.body.name,
        }));

        res.status(200).json({ 
            message: "user data changed successfully", 
            success: true 
        });
    }
    
    async deleteOldProfilePicture(req: Request, res: Response) {
        await userService.deleteUserProfilePicture(this.requireUser(req).id);

        res.status(200).json({ 
            message: "your profile picture has been deleted",
            success: true 
        });
    }
    
    async deleteUser(req: Request, res: Response) {
        await userService.deleteUser(this.requireUser(req).id);

        res.status(200).json({ 
            message: "user has been deleted successfully", 
            success: true
        });
    }

    private requireParam(req: Request, name: string) {
        const raw = req.params[name];
        const value = Array.isArray(raw) ? raw[0] : raw;
        if (!value || !value.trim()) throw new ChitChatApiError(400, `invalid ${name}`);
        return value;
    }

    private requireUser(req: Request) {
        const currentUser = req.user;
        if (!currentUser) throw new ChitChatApiError(401, "you are unauthorized");
        return currentUser;
    }
    
    async showAllUsers(req: Request, res: Response) {
        const searched = req.query.searched as string | undefined;
        const page = parseInt(req.query.page as string);
        const limit = parseInt(req.query.limit as string);

        const users = await userService.showAllUsers({
            id: this.requireUser(req).id,
            limit: limit,
            page: page
        });

        res.status(200).json({ 
            data: users,
            message: "users data has been retrieved successfully",
            success: true
        });
    }
    
    async showCurrentUser(req: Request, res: Response) {
        const user = await userService.showUserDetail(this.requireUser(req).id);

        res.status(200).json({
            data: user,
            message: "user data has been retrieved successfully",
            success: true
        });
    }
    
    async showOtherUser(req: Request, res: Response) {
        const user = await userService.showUserDetail(this.requireParam(req, "other_user_id"));

        res.status(200).json({
            data: user,
            message: "other user data has been retrieved successfully",
            success: true
        });
    }
}

const userController = new UserController();

export default userController;
