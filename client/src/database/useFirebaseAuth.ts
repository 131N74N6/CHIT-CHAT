import { useEffect } from "react";
import { useUserStore } from "../users/useUserStore";
import useFirebaseAuthStore from "./useFirebaseAuthStore";
import { onAuthStateChanged, signInWithCustomToken, signOut } from "firebase/auth";
import { firebaseAuth } from "./firebase_config";
import { apiRequest } from "../cores/api_core";
import { useQuery } from "@tanstack/react-query";

export default function useFirebaseAuth() {
    const authReady = useFirebaseAuthStore((state) => state.authReady);
    const setAuthReady = useFirebaseAuthStore((state) => state.setAuthReady);

    const firebaseUser = useFirebaseAuthStore((state) => state.firebaseUser);
    const setFirebaseUser = useFirebaseAuthStore((state) => state.setFirebaseUser);

    const currentUserId = useUserStore((state) => state.currentUserId);

    useEffect(() => {
        const unsub = onAuthStateChanged(firebaseAuth, (user) => {
            setFirebaseUser(user);
            setAuthReady(true);
        });

        return () => unsub();
    }, []);

    useEffect(() => {
        if (!authReady) return;
        if (!currentUserId) {
            if (firebaseAuth.currentUser) signOut(firebaseAuth).catch(() => {});
        }

        if (firebaseAuth.currentUser && firebaseAuth.currentUser.uid === currentUserId) return;

        let canceled = false;

        (async () => {
            const getSessionToken = useQuery({
                enabled: !!currentUserId,
                queryFn: async () => {
                    const endpoint = "/api/v1/users/session";
                    const response = await apiRequest<string>(endpoint, { method: "GET" });
                    return response.data;
                },
                queryKey: [`user-session-token-${currentUserId}`],
                retry: 3,
                retryDelay: 1000,
            });

            if (canceled) return;
            if (firebaseAuth.currentUser && firebaseAuth.currentUser.uid === currentUserId) return;
            if (getSessionToken.data) await signInWithCustomToken(firebaseAuth, getSessionToken.data);
        });

        return () => { canceled = true }
    }, [authReady, currentUserId]);

    return { authReady, firebaseUser };
}