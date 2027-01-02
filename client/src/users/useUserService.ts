import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useUserChatStore } from "../user_chats/useUserChatStore";
import { useUserStore } from "./useUserStore";
import { useNavbarStore } from "../navbar/useNavbarStore";
import { useRef } from "react";
import { useMessageStore } from "../alert/useMessageStore";
import { apiRequest, apiUpload } from "../cores/api_core";
import type { UserDetail, Users } from "./user_model";
import { useGroupChatStore } from "../group-chats/useGroupChatStore";
import { useGroupMemberStore } from "../group-members/useGroupMemberStore";
import { useGroupProfileStore } from "../groups/useGroupProfileStore";
import { useChatbotStore } from "../chatbots/useChatbotStore";

export default function useUserService() {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    
    const setMessage = useMessageStore((state) => state.setMessage);
    
    const resetGroupMessageState = useGroupChatStore((state) => state.resetGroupMessageState);
    
    const resetGroupMemberState = useGroupMemberStore((state) => state.resetGroupMemberState);
    
    const resetGroupProfileState = useGroupProfileStore((state) => state.resetGroupProfileState);

    const address = useUserStore((state) => state.address);
    const setAddress = useUserStore((state) => state.setAddress);

    const currentUserId = useUserStore((state) => state.currentUserId);
    const groupIds = useUserStore((state) => state.groupIds);
    
    const description = useUserStore((state) => state.description);
    const setDescription = useUserStore((state) => state.setDescription);

    const setEditMode = useUserStore((state) => state.setEditMode);

    const gender = useUserStore((state) => state.gender);
    const setGender = useUserStore((state) => state.setGender);

    const profilePicture = useUserStore((state) => state.profilePicture);
    const setProfilePicture = useUserStore((state) => state.setProfilePicture);

    const profilePictureUrl = useUserStore((state) => state.profilePictureUrl);
    const setProfilePictureUrl = useUserStore((state) => state.setProfilePictureUrl);

    const username = useUserStore((state) => state.username);
    const setUserName = useUserStore((state) => state.setUserName);

    const resetUserState = useUserStore((state) => state.resetUserState);

    const resetChatState = useUserChatStore((state) => state.resetChatState);
    
    const resetChatBotState = useChatbotStore((state) => state.resetChatBotState);

    const receiverId = useUserChatStore((state) => state.receiverId);

    const resetNavbarState = useNavbarStore((state) => state.resetNavbarState);

    const changeUserMt = useMutation({
        mutationFn: async () => {
            const endpoint = "/api/v1/users";
            const newUserInfo = new FormData();
            newUserInfo.append("address", address.trim());
            newUserInfo.append("description", description.trim());
            newUserInfo.append("gender", gender.trim());
            newUserInfo.append("name", username.trim());

            if (profilePicture) newUserInfo.append("file", profilePicture);

            await apiUpload(endpoint, newUserInfo, "PUT");
        },
        onError: (error) => {
            setMessage(error.message);
        },
        onSuccess: () => {
            if (fileInputRef.current) fileInputRef.current.value = "";
            
            queryClient.invalidateQueries({ queryKey: ["all-users"] });
            queryClient.invalidateQueries({ queryKey: ["current-user"] });
            
            queryClient.setQueryData(["current-user"], (old: any) => {
                if (!old) return old;
                return {
                    ...old,
                    user_name: username,
                    address: address,
                    gender: gender,
                    description: description,
                    profile_picture: profilePictureUrl 
                        ? { url: profilePictureUrl, public_id: old.profile_picture?.public_id || "pending" }
                        : old.profile_picture,
                };
            });

            if (groupIds.length > 0) {
                groupIds.map((group_id) => {
                    queryClient.invalidateQueries({ queryKey: [`group-chat-${group_id}`] });
                    queryClient.invalidateQueries({ queryKey: [`group-member-${group_id}`] });
                });
            }
            
            setUserName("-");
            setAddress("-");
            setDescription("-");
            setGender("-");
            setEditMode(false);
            setProfilePicture(null);
            setProfilePictureUrl(null); 
        }
    });

    const deleteUserMt = useMutation({
        mutationFn: async () => {
            const endpoint = "/api/v1/users";
            await apiRequest(endpoint, { method: "DELETE" });
        },
        onError: (error) => {
            setMessage(error.message);
        },
        onSuccess: () => {
            if (fileInputRef.current) fileInputRef.current.value = "";
            queryClient.setQueryData(["current-user"], null);
            queryClient.removeQueries({ queryKey: [`user-session-token-${currentUserId}`] }); 
            queryClient.clear();
            resetChatState();
            resetGroupMemberState();
            resetGroupMessageState();
            resetGroupProfileState();
            resetUserState();
            resetChatBotState();
            resetNavbarState();
            useGroupChatStore.persist.clearStorage();
            useUserStore.persist.clearStorage();
            useUserChatStore.persist.clearStorage();
            navigate({ to: "/sign-in" });
        }
    });

    const deleteUserProfilePictureMt = useMutation({
        mutationFn: async () => {
            const endpoint = "/api/v1/users/picture";
            await apiRequest(endpoint, { method: "PUT" });
        },
        onError: (error) => {
            setMessage(error.message);
        },
        onSuccess: () => {
            if (fileInputRef.current) fileInputRef.current.value = "";
            
            queryClient.invalidateQueries({ queryKey: ["all-users"], type: "active" });
            queryClient.invalidateQueries({ queryKey: ["current-user"], type: "active" });

            if (groupIds.length > 0) {
                groupIds.map((group_id) => {
                    queryClient.invalidateQueries({ queryKey: [`group-chat-${group_id}`] });
                    queryClient.invalidateQueries({ queryKey: [`group-member-${group_id}`] });
                });
            }
        }
    });

    const handleImagePreview = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        setProfilePicture(file!);
        const previewUrl = URL.createObjectURL(file as Blob);
        setProfilePictureUrl(previewUrl);
        if (fileInputRef.current) fileInputRef.current.value = "";
    }
    
    const showUsers = useInfiniteQuery({
        enabled: !!currentUserId,
        getNextPageParam: (lastPage, allPages) => {
            if (lastPage.length < 16) return;
            return allPages.length + 1;
        },
        queryFn: async ({pageParam = 1}: { pageParam?:number }) => {
            const endpoint = `/api/v1/users?page=${pageParam}&limit=${16}`;
            const request = await apiRequest<Users[]>(endpoint, { method: "GET" });
            return request.data ?? [];
        },
        initialPageParam: 1,
        queryKey: ["all-users"]
    });

    const showOtherUser = useQuery({
        enabled: !!receiverId && currentUserId !== receiverId,
        queryFn: async () => {
            const endpoint = `/api/v1/users/other/${receiverId}`;
            const request = await apiRequest<UserDetail>(endpoint, { method: "GET" });
            return request.data;
        },
        queryKey: [`other-user-${receiverId}`]
    });

    const isProcessing = [
        changeUserMt, deleteUserMt, deleteUserProfilePictureMt
    ].some((a => a.isPending));

    return {
        showUsers,
        changeUserMt,
        deleteUserMt,
        deleteUserProfilePictureMt,
        fileInputRef,
        handleImagePreview,
        isProcessing,
        showOtherUser,
    }
}