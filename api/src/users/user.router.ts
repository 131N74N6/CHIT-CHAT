import { Router } from "express";
import { authMiddleware } from "../auths/auth.middleware";
import userController from "./user.controller";
import userMiddleware from "./user.middleware";

const userProfileRouters = Router();

userProfileRouters.delete("/", authMiddleware, userController.deleteUser);

userProfileRouters.delete("/picture", authMiddleware, userController.deleteOldProfilePicture);

userProfileRouters.get("/", authMiddleware, userController.showAllUsers);

userProfileRouters.get("/me", authMiddleware, userController.showCurrentUser);

userProfileRouters.get("/other/:other_user_id", authMiddleware, userController.showOtherUser);

userProfileRouters.put("/", authMiddleware, userMiddleware.filePremission, userController.changeUser);

export default userProfileRouters;