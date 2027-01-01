import { useEffect } from "react";
import { useUserStore } from "../users/useUserStore";
import useFirebaseAuthStore from "./useFirebaseAuthStore";
import { onAuthStateChanged, signInWithCustomToken, signOut } from "firebase/auth";
import { firebaseAuth } from "./firebase_config";
import { apiRequest } from "../cores/api_core";
import { useQuery } from "@tanstack/react-query";

let signInFlight: Promise<unknown> | null = null;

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

        return unsub;
    }, [setAuthReady, setFirebaseUser]);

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

    useEffect(() => {
        const token = getSessionToken.data;
        if (!token) return;
        if (firebaseAuth.currentUser && firebaseAuth.currentUser.uid === currentUserId) return;

        if (!signInFlight) {
            signInFlight = signInWithCustomToken(firebaseAuth, token)
            .catch((error) => {
                console.error("[firebase-auth] signInWithCustomToken:", error?.code, error?.message);
            })
            .finally(() => { signInFlight = null; });
        }
    }, [currentUserId, getSessionToken.data]);

    useEffect(() => {
        if (authReady && !currentUserId && firebaseAuth.currentUser) {
            signOut(firebaseAuth).catch(() => {});
        }
    }, [authReady, currentUserId]);

    useEffect(() => {
        if (getSessionToken.error) {
            console.error("[firebase-auth] gagal ambil custom token:", getSessionToken.error.message);
        }
    }, [getSessionToken.error]);

    return { authReady, firebaseUser };
}