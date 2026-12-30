import { create } from "zustand";
import type { UserState } from "./user_model";
import { persist } from "zustand/middleware";

export const useUserStore = create<UserState>()(persist((set) => ({
    address: "",
    setAddress: (address) => set({ address }),

    currentUserId: undefined,
    setCurrentUserId: (currentUserId) => set({ currentUserId }),

    currentUserRoomIds: undefined,
    setCurrentUserRoomIds: (currentUserRoomIds) => set({ currentUserRoomIds }),

    description: "",
    setDescription: (description) => set({ description }),

    editMode: false,
    setEditMode: (editMode) => set({ editMode }),
    
    gender: "",
    setGender: (gender) => set({ gender }),

    groupIds: [],
    setGroupIds: (groupIds: string[]) => set({ groupIds }),

    oldProfilePicture: null,
    setOldProfilePicture: (oldProfilePicture) => set({ oldProfilePicture }),

    profilePicture: null,
    setProfilePicture: (profilePicture) => set({ profilePicture }),

    profilePictureUrl: null,
    setProfilePictureUrl: (profilePictureUrl) => set({ profilePictureUrl }),

    resetUserState: () => set({
        address: "",
        currentUserId: undefined,
        currentUserRoomIds: undefined,
        description: "",
        editMode: false,
        oldProfilePicture: null,
        profilePicture: null,
        profilePictureUrl: null,
        roomCode: "",
        showUserProfilePopUp: false,
        username: "",
    }),
    
    roomCode: "",
    setRoomCode: (roomCode) => set({ roomCode }),

    showUserProfilePopUp: false,
    setShowUserProfilePopUp: (showUserProfilePopUp) => set({ showUserProfilePopUp }),

    username: "",
    setUserName: (username) => set({ username }),
}), {
    name: "user_info",
    partialize: (state) =>({
        currentUserId: state.currentUserId,
        groupIds: state.groupIds
    })}
));