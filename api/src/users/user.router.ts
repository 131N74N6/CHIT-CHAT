import { Router } from "express";
import { authMiddleware } from "../auths/auth.middleware";
import { 
    changeUser, 
    deleteOldProfilePicture, 
    deleteUser, 
    joinRoom, 
    showAllUsers, 
    showCurrentUser, 
    showReceiverProfile 
} from "./user.controller";
import userMiddleware from "./user.middleware";

const userProfileRouters = Router();

userProfileRouters.delete("/rm", authMiddleware, deleteUser);

userProfileRouters.delete("/rm-pict", authMiddleware, deleteOldProfilePicture);

userProfileRouters.get("/show", authMiddleware, showCurrentUser);

userProfileRouters.get("/show-all", authMiddleware, showAllUsers);

userProfileRouters.get("/other/:receiver_id", authMiddleware, showReceiverProfile);

userProfileRouters.put("/join-room", authMiddleware, joinRoom);

userProfileRouters.put("/remake", authMiddleware, userMiddleware.filePremission, changeUser);

export default userProfileRouters;