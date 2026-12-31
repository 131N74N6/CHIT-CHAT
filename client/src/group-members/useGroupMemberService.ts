import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMessageStore } from "../alert/useMessageStore";
import { useUserStore } from "../users/useUserStore";
import { apiRequest } from "../cores/api_core";
import { useGroupChatStore } from "../group-chats/useGroupChatStore";
import useGroupMemberWebSocket from "./useGroupMemberWebSocket";
import { useGroupMemberStore } from "./useGroupMemberStore";
import useDebounce from "../cores/useDebounce";
import { useNavigate } from "@tanstack/react-router";
import { useGroupProfileStore } from "../groups/useGroupProfileStore";
import type { GroupMember } from "./group-member_model";

export default function useGroupMemberService() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const groupId = useGroupChatStore((state) => state.groupId);
    const setGroupId = useGroupChatStore((state) => state.setGroupId);
    
    const setShowGroupChatFilesPopUp = useGroupChatStore((state) => state.setShowGroupChatFilesPopUp);
    const setShowGroupChatPopUp = useGroupChatStore((state) => state.setShowGroupChatPopUp);
    const setShowGroupChatFilePreviewPopUp = useGroupChatStore((state) => state.setShowGroupChatFilePreviewPopUp);

    const searchedGroupMember = useGroupMemberStore((state) => state.searchedGroupMember);
    const setShowMemberPopUp = useGroupMemberStore((state) => state.setShowMemberPopUp);
    const search = useDebounce<string>(500, searchedGroupMember.trim());
    
    const setShowProfile = useGroupProfileStore((state) => state.setShowProfile);
    
    const setMessage = useMessageStore((state) => state.setMessage);
    
    const roomCode = useUserStore((state) => state.roomCode);
    const currentUserId = useUserStore((state) => state.currentUserId);
    const setRoomCode = useUserStore((state) => state.setRoomCode);

    useGroupMemberWebSocket();

    const isGroupOwner = useQuery({
        enabled: !!currentUserId && !!groupId,
        queryFn: async () => {
            const endpoint = `/api/v1/group-members/is-owner/${groupId}`;
            const request = await apiRequest<boolean>(endpoint, { method: "GET" });
            return request.data ?? false;
        },
        queryKey: [`is-group-owner-${groupId}`]
    });

    const joinGroupMt = useMutation({
        mutationFn: async () => {
            const endpoint = "/api/v1/group-members";
            const data = JSON.stringify({ group_id: roomCode.trim() });
            await apiRequest(endpoint, { body: data, method: "POST" });
        },
        onError: (error) => {
            setMessage(error.message);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                predicate: (query) => {
                    const key = query.queryKey[0];
                    if (typeof key !== "string") return false;

                    return (
                        key.startsWith("group-member-") ||
                        key.startsWith("current-user") ||
                        key.startsWith("available-group-")
                    );
                }
            });

            setGroupId(roomCode);
            setRoomCode("");
        }
    });

    const kickMemberMt = useMutation({
        mutationFn: async (id: string) => {
            const endpoint = "/api/v1/group-members/kick";
            const data = JSON.stringify({ group_id: groupId.trim(), id: id.trim() });
            await apiRequest(endpoint, { body: data, method: "DELETE" });
        },
        onError: (error) => {
            setMessage(error.message);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                predicate: (query) => {
                    const key = query.queryKey[0];
                    if (typeof key !== "string") return false;

                    return (
                        key.startsWith("group-member-") ||
                        key.startsWith("current-user") ||
                        key.startsWith("available-group-")
                    );
                }
            });

            setRoomCode("");
        }

    });

    const leftGroupMt = useMutation({
        mutationFn: async () => {
            const endpoint = "/api/v1/group-members/left";
            const data = JSON.stringify({ group_id: groupId.trim() });
            await apiRequest(endpoint, { body: data, method: "DELETE" });
        },
        onError: (error) => {
            setMessage(error.message);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                predicate: (query) => {
                    const key = query.queryKey[0];
                    if (typeof key !== "string") return false;

                    return (
                        key.startsWith("group-member-") ||
                        key.startsWith("current-user") ||
                        key.startsWith("available-group-")
                    );
                }
            });

            setRoomCode("");
            setGroupId("");
            setShowGroupChatPopUp(false);
            setShowMemberPopUp(false);
            setShowProfile(false);
            setShowGroupChatFilesPopUp(false);
            setShowGroupChatFilePreviewPopUp(false);
            navigate({ to: "/groups" });
        }
    });

    const showGroupMembers = useInfiniteQuery({
        enabled: !!currentUserId && !!groupId,
        getNextPageParam: (lastPage, allPages) => {
            if (lastPage.length < 18) return;
            return allPages.length + 1;
        },
        initialPageParam: 1,
        queryFn: async ({ pageParam = 1 }: { pageParam?: number }) => {
            const endpoint = search && search !== "" ? 
            `/api/v1/group-members/${groupId}&name=${search.trim()}&page=${pageParam}&limit=${18}` : 
            `/api/v1/group-members/${groupId}&page=${pageParam}&limit=${18}`;

            const request = await apiRequest<GroupMember[]>(endpoint, { method: "GET" });
            return request.data ?? [];
        },
        queryKey: search ? [`group-member-${groupId}-${search}`] : 
        [`group-member-${groupId}`]
    });

    const isProcessing = [joinGroupMt, kickMemberMt, leftGroupMt].some(feature => feature.isPending);

    return {
        isProcessing,
        isGroupOwner,
        joinGroupMt,
        kickMemberMt,
        leftGroupMt,
        showGroupMembers
    }
}