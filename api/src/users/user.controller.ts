import { Request, Response } from "express";
import userService from "./user.service.js";
import { userSchema } from "./user.model.js";
import { getAuth } from "firebase-admin/auth";
import { requireParam, requireUser } from "../auths/auth.middleware.js";

class UserController {
    async changeUser(req: Request, res: Response) {
        await userService.changeUser(userSchema.shape.changeRaw.parse({
            id: requireUser(req).id,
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
        await userService.deleteUserProfilePicture(requireUser(req).id);

        res.status(200).json({ 
            message: "your profile picture has been deleted",
            success: true 
        });
    }
    
    async deleteUser(req: Request, res: Response) {
        await userService.deleteUser(requireUser(req).id);

        res.status(200).json({ 
            message: "user has been deleted successfully", 
            success: true
        });
    }

    async findSessionToken(req: Request, res: Response) {
        const currentUserId = requireUser(req).id;
        const sessionToken = await getAuth().createCustomToken(currentUserId);

        res.status(200).json({ 
            data: sessionToken,
            message: "user session has been retrieved successfully", 
            success: true
        });
    }
    
    async showAllUsers(req: Request, res: Response) {
        const searched = req.query.name as string | undefined;
        const page = parseInt(req.query.page as string);
        const limit = parseInt(req.query.limit as string);

        const users = await userService.showAllUsers({
            id: requireUser(req).id,
            limit: limit,
            name: searched,
            page: page
        });

        res.status(200).json({ 
            data: users,
            message: "users data has been retrieved successfully",
            success: true
        });
    }
    
    async showCurrentUser(req: Request, res: Response) {
        const user = await userService.showUserDetail(requireUser(req).id);

        res.status(200).json({
            data: user,
            message: "user data has been retrieved successfully",
            success: true
        });
    }
    
    async showOtherUser(req: Request, res: Response) {
        const user = await userService.showUserDetail(requireParam(req, "other_user_id"));

        res.status(200).json({
            data: user,
            message: "other user data has been retrieved successfully",
            success: true
        });
    }
}

const userController = new UserController();

export default userController;
