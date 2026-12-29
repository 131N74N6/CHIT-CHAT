import dotenv from "dotenv";
dotenv.config();

import { v2 } from "cloudinary";
import express from "express";
import { Request, Response } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import userProfileRouters from "./users/user.router";
import userChatsRouters from "./user-chats/user-chat.router";
import chatBotRouters from "./chatbots/chatbot.router";
import groupChatsRouters from "./group-chats/group-chat.router";
import roomProfileRouters from "./group-profiles/group-profile.router";
import roomMembersRouters from "./group-members/group-member.router";
import { toNodeHandler } from "better-auth/node";
import authService from "./auths/auth.service";
import errorMiddleware from "./errors/error.middleware";

const app = express();
const port = process.env.PORT || 3000;

v2.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
    api_key: process.env.CLOUDINARY_API_KEY!,
    api_secret: process.env.CLOUDINARY_API_SECRET!
});

app.use(cors({
    credentials: true,
    origin: [
        "http://localhost:3000",
        "http://localhost:5173"
    ]
}));
app.all("/api/auth/*splat", toNodeHandler(authService.betterAuthConfig));
app.use(express.json());
app.use(cookieParser());
app.use("/api/v1/chatbots", chatBotRouters);
app.use("/api/v1/group-chats", groupChatsRouters);
app.use("/api/v1/group-members", roomMembersRouters);
app.use("/api/v1/group-profiles", roomProfileRouters);
app.use("/api/v1/user-chats", userChatsRouters);
app.use("/api/v1/users", userProfileRouters);
app.get("/", (_: Request, res: Response) => res.send("Express.js api is active"));
app.get("/api", (_: Request, res: Response) => res.send("Express.js api routes is ready"));
app.get("/api/v1", (_: Request, res: Response) => res.send("Express.js api version: 1.0.0"));
app.use(errorMiddleware.handler);
app.use(errorMiddleware.notFoundHanlder);

if (process.env.NODE_ENV !== "production") {
    app.listen(port, () => console.log(`api running on http://localhost:${port}`));
}

export default app;