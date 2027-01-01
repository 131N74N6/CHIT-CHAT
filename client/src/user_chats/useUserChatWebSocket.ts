import { useEffect } from "react";
import { useUserChatStore } from "./useUserChatStore";
import { useUserStore } from "../users/useUserStore";
import { useQueryClient } from "@tanstack/react-query";
import { useMessageStore } from "../alert/useMessageStore";
import useFirebaseAuth from "../database/useFirebaseAuth";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { firebaseDb } from "../database/firebase_config";

export default function useUserChatWebSocket() {
    const queryClient = useQueryClient();
    const firebaseAuthState = useFirebaseAuth();
    
    const currentUserId = useUserStore((state) => state.currentUserId);
    const receiverId = useUserChatStore((state) => state.receiverId);
    const setMessage = useMessageStore((state) => state.setMessage);

    useEffect(() => {
        if (!firebaseAuthState.firebaseUser) return;
        if (!currentUserId || currentUserId === "") return;
        if (!receiverId || receiverId === "") return;

        const unsubscribeForReceivers = onSnapshot(
            query(
                collection(firebaseDb, "user_chats"),
                where("sender_id", "==", receiverId),
                where("receiver_id", "==", currentUserId)
            ),
            (snapshot) => {
                if (snapshot.docChanges().length === 0) return;
                queryClient.invalidateQueries({ queryKey: [`user-messages-${receiverId}`] });
            },
            (error) => {
                console.error("Error in user chat WebSocket:", error);
                setMessage(error.message);
            }
        );

        const unsubscribeForSenders = onSnapshot(
            query(
                collection(firebaseDb, "user_chats"),
                where("sender_id", "==", currentUserId),
                where("receiver_id", "==", receiverId)
            ),
            (snapshot) => {
                if (snapshot.docChanges().length === 0) return;
                queryClient.invalidateQueries({ queryKey: [`user-messages-${receiverId}`] });
            },
            (error) => {
                console.error("Error in user chat WebSocket:", error);
                setMessage(error.message);
            }
        );

        return () => {
            unsubscribeForReceivers();
            unsubscribeForSenders();
        }
    }, [firebaseAuthState.firebaseUser, currentUserId, receiverId, queryClient, setMessage]);
}
