import type { User } from "firebase/auth";

export interface FirebaseAuthState {
    firebaseUser: User | null;
    setFirebaseUser: (firebaseUser: User | null) => void;

    authReady: boolean;
    setAuthReady: (authReady: boolean) => void;

    resetFirebaseAuthState: () => void;
}