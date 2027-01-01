import { useEffect } from "react";
import { useMessageStore } from "../alert/useMessageStore";
import { useGroupChatStore } from "../group-chats/useGroupChatStore";
import { useUserStore } from "../users/useUserStore";
import { useQueryClient } from "@tanstack/react-query";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { firebaseDb } from "../database/firebase_config";
import useFirebaseAuth from "../database/useFirebaseAuth";

export default function useGroupMemberWebSocket() {
    const queryClient = useQueryClient();
    const firebaseAuth = useFirebaseAuth();

    const setMessage = useMessageStore((state) => state.setMessage);
    const groupId = useGroupChatStore((state) => state.groupId);
    const currentUserId = useUserStore((state) => state.currentUserId);
    
    useEffect(() => {
        if (!groupId || groupId === "") return;
        if (!currentUserId || currentUserId === "") return;

        const unsubscribe = onSnapshot(
            query(
                collection(firebaseDb, "group_members"),
                where("group_id", "==", groupId)
            ),
            (snapshot) => {
                if (snapshot.docChanges().length === 0) return;

                queryClient.invalidateQueries({
                    predicate: (query) => {
                        const key = query.queryKey[0];
                        if (typeof key !== "string") return false;

                        return (
                            key.startsWith("group-member-") ||
                            key.startsWith("available-group-")
                        );
                    }
                });
            },
            (error) => {
                console.error("Error in group member WebSocket:", error);
                setMessage(error.message);
            }
        );

        return () => unsubscribe();
    }, [firebaseAuth.firebaseUser, groupId, queryClient, setMessage]);
}