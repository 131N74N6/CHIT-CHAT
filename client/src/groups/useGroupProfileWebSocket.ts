import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useMessageStore } from "../alert/useMessageStore";
import { useGroupChatStore } from "../group-chats/useGroupChatStore";
import { useUserStore } from "../users/useUserStore";
import useFirebaseAuth from "../database/useFirebaseAuth";
import { doc, onSnapshot } from "firebase/firestore";
import { firebaseDb } from "../database/firebase_config";

export default function useGroupProfileWebSocket() {
    const queryClient = useQueryClient();
    const firebaseAuthState = useFirebaseAuth();

    const setMessage = useMessageStore((state) => state.setMessage);
    const groupId = useGroupChatStore((state) => state.groupId);
    const currentUserId = useUserStore((state) => state.currentUserId);
    
    useEffect(() => {
        if (!firebaseAuthState.firebaseUser) return;
        if (!currentUserId || currentUserId === "") return;
        if (!groupId || groupId === "") return;

        const unsubscribe = onSnapshot(
            doc(firebaseDb, "groups", groupId),
            (snapshot) => {
                if (!snapshot.exists()) return;

                queryClient.invalidateQueries({
                    predicate: (query) => {
                        const key = query.queryKey[0];
                        if (typeof key !== "string") return false;

                        return (
                            key.startsWith(`group-profile-${groupId}`) ||
                            key.startsWith(`available-group-${currentUserId}`)
                        );
                    }
                });
            }
        );

        return () => unsubscribe();
    }, [firebaseAuthState.firebaseUser, groupId, queryClient, setMessage]);
}