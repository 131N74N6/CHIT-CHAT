import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useUserChatStore } from "../user_chats/useUserChatStore";
import { useNavbarStore } from "../navbar/useNavbarStore";
import { useChatbotStore } from "../chatbots/useChatbotStore";
import { useMessageStore } from "../alert/useMessageStore";
import { useAuthStore } from "./useAuthStore";
import { useEffect } from "react";
import { useUserStore } from "../users/useUserStore";
import { useGroupChatStore } from "../group-chats/useGroupChatStore";
import { useGroupMemberStore } from "../group-members/useGroupMemberStore";
import { useGroupProfileStore } from "../groups/useGroupProfileStore";
import { apiRequest } from "../cores/api_core";
import useUserWebSocket from "../users/useUserWebSocket";
import type { UserDetail } from "../users/user_model";
import { betterAuthClient } from "./auth_config";

export default function useAuthService() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const setMessage = useMessageStore((state) => state.setMessage);

    const emailForSignUp = useAuthStore((state) => state.emailForSignUp);
    const emailForSignIn = useAuthStore((state) => state.emailForSignIn);

    const passwordForSignUp = useAuthStore((state) => state.passwordForSignUp);
    const passwordForSignIn = useAuthStore((state) => state.passwordForSignIn);

    const userNameForSignUp = useAuthStore((state) => state.userNameForSignUp);
    
    const resetSignInState = useAuthStore((state) => state.resetSignInState);
    const resetSignUpState = useAuthStore((state) => state.resetSignUpState);
        
    const resetGroupMessageState = useGroupChatStore((state) => state.resetGroupMessageState);
    
    const resetGroupMemberState = useGroupMemberStore((state) => state.resetGroupMemberState);
    
    const resetGroupProfileState = useGroupProfileStore((state) => state.resetGroupProfileState);

    const resetChatState = useUserChatStore((state) => state.resetChatState);
    const resetChatBotState = useChatbotStore((state) => state.resetChatBotState);
    
    const resetNavbarState = useNavbarStore((state) => state.resetNavbarState);
    
    const currentUserId = useUserStore((state) => state.currentUserId);
    const setCurrentUserId = useUserStore((state) => state.setCurrentUserId);

    const resetUserState = useUserStore((state) => state.resetUserState);

    useUserWebSocket();

    const getCurrentUser = useQuery({
        queryKey: ["current-user"],
        queryFn: async () => {
            const sessionResponse = await betterAuthClient.getSession();
            const session = sessionResponse.data;
            if (!session?.user?.id) return null;

            const meResponse = await apiRequest<UserDetail>("/api/v1/users/me", { method: "GET" });
            if (sessionResponse.error || !meResponse.data || !meResponse.data.id) return null;

            const user = meResponse.data;

            return { 
                id: user.id,
                address: user.address, 
                created_at: user.createdAt,
                description: user.description,
                gender: user.gender, 
                image: user.image,
                image_public_id: user.image_public_id,
                name: user.name,
                user_session: sessionResponse.data?.session ?? null
            }
        },
        retry: false
    });

    useEffect(() => {
        if (getCurrentUser.data && getCurrentUser.data.id) {
            setCurrentUserId(getCurrentUser.data.id);
        }
    }, [getCurrentUser.data?.id, setCurrentUserId]);

    const signInMt = useMutation({
        mutationFn: async () => {
            const request = await betterAuthClient.signIn.email({
                email: emailForSignIn.trim(),
                password: passwordForSignIn.trim()
            });

            if (request.error) throw new Error(request.error.message);
            return request.data.user;
        },
        onError: (error) => {
            const errorMessage = parseAuthError(error);
            setMessage(errorMessage);
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["current-user"] });
            navigate({ to: "/home" });
            resetSignInState();
        }
    });

    const signOutMt = useMutation({
        mutationFn: async () => {
            const request = await betterAuthClient.signOut();
            if (request.error) throw new Error(request.error.message);
            return request.data;
        },
        onError: (error) => {
            const errorMessage = parseAuthError(error);
            setMessage(errorMessage);
        },
        onSuccess: () => {
            queryClient.setQueryData(['current-user'], null);
            queryClient.removeQueries({ queryKey: [`user-session-token-${currentUserId}`] }); 
            queryClient.clear();
            resetChatState();
            resetGroupMemberState();
            resetGroupMessageState();
            resetGroupProfileState();
            resetChatBotState();
            resetUserState();
            resetNavbarState();
            useGroupChatStore.persist.clearStorage();
            useUserStore.persist.clearStorage();
            useUserChatStore.persist.clearStorage();
            navigate({ to: "/sign-in" });
        }
    });

    const signUpMt = useMutation({
        mutationFn: async () => {
            const request = await betterAuthClient.signUp.email({
                address: "-",
                description: "-",
                email: emailForSignUp.trim(),
                gender: "-",
                image: "-",
                image_filename: "-",
                image_filetype: "-",
                image_public_id: "-",
                image_resource_type: "-",
                name: userNameForSignUp.trim(),
                name_lower: userNameForSignUp.trim().toLowerCase(),
                password: passwordForSignUp.trim(),
            });

            if (request.error) throw new Error(request.error.message);
            return request.data.user;
        },
        onError: (error) => {
            const errorMessage = parseAuthError(error);
            setMessage(errorMessage);
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["current-user"] });
            navigate({ to: "/home" });
            resetSignUpState();
        }
    });

    function parseAuthError(error: any): string {
        const message = error.message || "";
        
        if (message.includes("Invalid email address")) return "invalid email";
        
        if (message.includes("Too small: expected string to have >=1 characters")) {
            if (message.includes("password")) return "Password is required";
            if (message.includes("email")) return "Email is required";
        }

        if (message.includes("password") && message.includes("minPasswordLength")) {
            return "Password length must be 8 character";
        }

        if (message.includes("email") && message.includes("already exists")) {
            return "Email already exist";
        }
        
        return message || "something went wrong. try again later";
    }

    const isProcessing = [signInMt, signOutMt, signUpMt].some((p) => p.isPending);

    return { getCurrentUser, isProcessing, signInMt, signOutMt, signUpMt }
}