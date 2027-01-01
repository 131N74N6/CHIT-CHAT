import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useGroupChatStore } from "./useGroupChatStore";
import { useMessageStore } from "../alert/useMessageStore";
import { useUserStore } from "../users/useUserStore";
import useFirebaseAuth from "../database/useFirebaseAuth";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { firebaseDb } from "../database/firebase_config";

export default function useGroupChatWebSocket() {
    const queryClient = useQueryClient();
    const firebaseAuthState = useFirebaseAuth();

    const setMessage = useMessageStore((state) => state.setMessage);
    const groupId = useGroupChatStore((state) => state.groupId);
    const currentUserId = useUserStore((state) => state.currentUserId);
    
    useEffect(() => {
        if (!firebaseAuthState.firebaseUser) return;
        if (!groupId || groupId === "") return;
        if (!currentUserId || currentUserId === "") return;

        const unsubscribe = onSnapshot(
            query(
                collection(firebaseDb, "group_chats"),
                where("group_id", "==", groupId)
            ),
            (snapshot) => {
                if (snapshot.docChanges().length === 0) return;
                queryClient.invalidateQueries({ queryKey: [`group-chat-${groupId}`] });
            },
            (error) => {
                console.error("Error in group chat WebSocket:", error);
                setMessage(error.message);
            }
        );

        return () => unsubscribe();
    }, [firebaseAuthState.firebaseUser, groupId, queryClient, setMessage]);
}