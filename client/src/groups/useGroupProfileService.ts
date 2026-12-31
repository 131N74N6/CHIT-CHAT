import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMessageStore } from "../alert/useMessageStore";
import { useNavigate } from "@tanstack/react-router";
import { useUserStore } from "../users/useUserStore";
import { useGroupProfileStore } from "./useGroupProfileStore";
import { useRef } from "react";
import { useGroupChatStore } from "../group-chats/useGroupChatStore";
import { apiRequest, apiUpload } from "../cores/api_core";
import type { IGroupProfileDetail, IGroups } from "./group_model";
import useGroupProfileWebSocket from "./useGroupProfileWebSocket";
import { useGroupMemberStore } from "../group-members/useGroupMemberStore";

export default function useGroupProfileService() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const setMessage = useMessageStore((state) => state.setMessage);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const currentUserId = useUserStore((state) => state.currentUserId);
    const groupId = useGroupChatStore((state) => state.groupId);
    const setGroupId = useGroupChatStore((state) => state.setGroupId);
    
    const setShowGroupChatFilesPopUp = useGroupChatStore((state) => state.setShowGroupChatFilesPopUp);
    const setShowGroupChatPopUp = useGroupChatStore((state) => state.setShowGroupChatPopUp);
    const setShowGroupChatFilePreviewPopUp = useGroupChatStore((state) => state.setShowGroupChatFilePreviewPopUp);
    
    const setShowMemberPopUp = useGroupMemberStore((state) => state.setShowMemberPopUp);
    
    const setEditMode = useGroupProfileStore((state) => state.setEditMode);
    const setShowProfile = useGroupProfileStore((state) => state.setShowProfile);

    const groupDescription = useGroupProfileStore((state) => state.groupDescription);
    const setGroupDescription = useGroupProfileStore((state) => state.setGroupDescription);

    const groupName = useGroupProfileStore((state) => state.groupName);
    const setGroupName = useGroupProfileStore((state) => state.setGroupName);

    const selectedProfileGroup = useGroupProfileStore((state) => state.selectedProfileGroup);
    const setSelectedProfileGroup = useGroupProfileStore((state) => state.setSelectedProfileGroup);

    const setSelectedProfileGroupUrl = useGroupProfileStore((state) => state.setSelectedProfileGroupUrl);

    useGroupProfileWebSocket();

    const changeGroupMt = useMutation({
        mutationFn: async () => {
            const endpoint = "/api/v1/groups";
            const newGroupData = new FormData();
            newGroupData.append("id", groupId.trim());
            newGroupData.append("group_name", groupName.trim());
            if (groupDescription) newGroupData.append("group_description", groupDescription.trim());
            if (selectedProfileGroup) newGroupData.append("file", selectedProfileGroup);

            await apiUpload(endpoint, newGroupData, "PUT");
        },
        onError: (error) => {
            setMessage(error.message);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                predicate: (query) => {
                    const queryKey = query.queryKey;
                    if (Array.isArray(queryKey) && queryKey.length > 0 && typeof queryKey[0] === "string") {
                        return queryKey[0].startsWith(`group-profile-${groupId}`) ||
                        queryKey[0].startsWith(`available-group-${currentUserId}`);
                    }
                    return false;
                }
            });

            setSelectedProfileGroup(null);
            setSelectedProfileGroupUrl(null);
            setGroupDescription("");
            setGroupName("");
            setEditMode(false);
        }
    });
        
    const createGroupMt = useMutation({
        mutationFn: async () => {
            const endpoint = "/api/v1/groups";
            const newGroupData = new FormData();
            newGroupData.append("group_name", groupName.trim());
            if (groupDescription) newGroupData.append("group_description", groupDescription.trim());
            if (selectedProfileGroup) newGroupData.append("file", selectedProfileGroup);

            await apiUpload(endpoint, newGroupData, "POST");
        },
        onError: (error) => {
            setMessage(error.message);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                predicate: (query) => {
                    const queryKey = query.queryKey;
                    if (Array.isArray(queryKey) && queryKey.length > 0 && typeof queryKey[0] === "string") {
                        return queryKey[0].startsWith(`group-member-${groupId}`) ||
                        queryKey[0].startsWith(`available-group-${currentUserId}`);
                    }
                    return false;
                }
            });

            setSelectedProfileGroup(null);
            setSelectedProfileGroupUrl(null);
            setGroupDescription("");
            setGroupName("");
            navigate({ to: "/groups" });
        }
    });

    const deleteGroupMt = useMutation({
        mutationFn: async () => {
            const endpoint = "/api/v1/groups";
            const data = JSON.stringify({ id: groupId.trim() });
            await apiRequest(endpoint, { body: data, method: "DELETE" });
        },
        onError: (error) => {
            setMessage(error.message);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                predicate: (query) => {
                    const queryKey = query.queryKey;
                    if (Array.isArray(queryKey) && queryKey.length > 0 && typeof queryKey[0] === "string") {
                        return queryKey[0].startsWith(`group-chat-${groupId}`) ||
                        queryKey[0].startsWith(`group-member-${groupId}`) ||
                        queryKey[0].startsWith(`available-group-${currentUserId}`) ||
                        queryKey[0].startsWith(`group-profile-${groupId}`);
                    }
                    return false;
                }
            });

            setShowGroupChatPopUp(false);
            setShowMemberPopUp(false);
            setShowProfile(false);
            setShowGroupChatFilesPopUp(false);
            setShowGroupChatFilePreviewPopUp(false);
            setGroupId("");
            navigate({ to: "/groups" });
        }
    });

    const deleteGroupProfilePictureMt = useMutation({
        mutationFn: async () => {
            const endpoint = "/api/v1/groups/rm-pict";
            const data = JSON.stringify({ id: groupId.trim() });
            await apiRequest(endpoint, { body: data, method: "PUT" });
        },
        onError: (error) => {
            setMessage(error.message);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                predicate: (query) => {
                    const queryKey = query.queryKey;
                    if (Array.isArray(queryKey) && queryKey.length > 0 && typeof queryKey[0] === "string") {
                        return queryKey[0].startsWith(`group-chat-${groupId}`) ||
                        queryKey[0].startsWith(`group-member-${groupId}`) ||
                        queryKey[0].startsWith(`available-group-${currentUserId}`) ||
                        queryKey[0].startsWith(`group-profile-${groupId}`);
                    }
                    return false;
                }
            });
        }
    });
    
    const handleImagePreview = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        setSelectedProfileGroup(file!);
        const previewUrl = URL.createObjectURL(file as Blob);
        setSelectedProfileGroupUrl(previewUrl);
        if (fileInputRef.current) fileInputRef.current.value = "";
    }

    const showJoinedGroup = useInfiniteQuery({
        enabled: !!currentUserId,
        getNextPageParam: (lastPage, allPages) => {
            if (lastPage.length < 16) return;
            return allPages.length + 1;
        },
        queryFn: async ({ pageParam = 1 }: { pageParam?: number }) => {
            const endpoint = `/api/v1/groups?limit=${16}&page=${pageParam}`;
            const request = await apiRequest<IGroups[]>(endpoint, { method: "GET" });
            return request.data ?? [];
        },
        initialPageParam: 1,
        queryKey: [`available-group-${currentUserId}`]
    });

    const showGroupDetail = useQuery({
        enabled: !!groupId,
        queryFn: async () => {
            const endpoint = `/api/v1/groups/${groupId}`;
            const request = await apiRequest<IGroupProfileDetail>(endpoint, { method: "GET" });
            return request.data;
        },
        queryKey: [`group-profile-${groupId}`]
    });

    const isProcessing = [
        changeGroupMt, deleteGroupMt, createGroupMt, deleteGroupProfilePictureMt
    ].some((feature) => feature.isPending);

    return { 
        showJoinedGroup,
        changeGroupMt,
        deleteGroupProfilePictureMt,
        showGroupDetail,
        deleteGroupMt,
        fileInputRef, 
        handleImagePreview,
        isProcessing, 
        createGroupMt, 
    }
}