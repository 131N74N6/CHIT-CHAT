import { create } from "zustand";
import type { FirebaseAuthState } from "./firebase_model";

const useFirebaseAuthStore = create<FirebaseAuthState>((set) => ({
   authReady: false,
   setAuthReady: (authReady) => set({ authReady }), 

   firebaseUser: null,
   setFirebaseUser: (firebaseUser) => set({ firebaseUser }),

   resetFirebaseAuthState: () => set({
        authReady: false,
        firebaseUser: null
    }),
}));

export default useFirebaseAuthStore;