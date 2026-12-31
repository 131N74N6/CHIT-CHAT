import authService from "./auth.service.js";

export type AuthServiceApi = typeof authService.betterAuthConfig;
export type Session = typeof authService.betterAuthConfig.$Infer.Session;
export type TUserData = typeof authService.betterAuthConfig.$Infer.Session.user;