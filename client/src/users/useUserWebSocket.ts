import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useMessageStore } from "../alert/useMessageStore";
import { useUserStore } from "../users/useUserStore";
import useFirebaseAuth from "../database/useFirebaseAuth";
import { doc, onSnapshot } from "firebase/firestore";
import { firebaseDb } from "../database/firebase_config";

export default function useUserWebSocket() {
    const queryClient = useQueryClient();
    const firebaseAuthState = useFirebaseAuth();

    const setMessage = useMessageStore((state) => state.setMessage);
    const currentUserId = useUserStore((state) => state.currentUserId);
    
    useEffect(() => {
        if (!firebaseAuthState.firebaseUser) return;
        if (!currentUserId || currentUserId === "") return;

        const unsubscribe = onSnapshot(
            doc(firebaseDb, "users", currentUserId),
            (snapshot) => {
                if (!snapshot.exists()) return;

                queryClient.invalidateQueries({
                    predicate: (query) => {
                        const key = query.queryKey[0];
                        if (typeof key !== "string") return false;

                        return (
                            key.startsWith("current-user") ||
                            key.startsWith("all-users") ||
                            key.startsWith("group-member-") ||
                            key.startsWith("other-user-") ||
                            key.startsWith("group-chat-")
                        );
                    }
                });
            },
            (error) => {
                console.error("Error in user WebSocket:", error);
                setMessage(error.message);
            }
        );

        return () => unsubscribe();
    }, [currentUserId, firebaseAuthState.firebaseUser, queryClient, setMessage]);
}