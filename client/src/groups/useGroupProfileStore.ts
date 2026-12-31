import { create } from "zustand";
import type { IGroupProfileState } from "./group_model";

export const useGroupProfileStore = create<IGroupProfileState>((set) => ({
    groupDescription: "",
    setGroupDescription: (groupDescription) => set({ groupDescription }),

    groupName: "",
    setGroupName: (groupName) => set({ groupName }),

    editMode: false,
    setEditMode: (editMode) => set({ editMode }),

    oldGroupProfilePicture: "",
    setOldGroupProfilePicture: (oldGroupProfilePicture) => set({ oldGroupProfilePicture }),
    
    resetGroupProfileState: () => set({
        editMode: false,
        groupDescription: "",
        oldGroupProfilePicture: "",
        selectedProfileGroup: null,
        selectedProfileGroupUrl: null
    }),
    
    selectedProfileGroup: null,
    setSelectedProfileGroup: (selectedProfileGroup) => set({ selectedProfileGroup }),
    
    selectedProfileGroupUrl: null,
    setSelectedProfileGroupUrl: (selectedProfileGroupUrl) => set({ selectedProfileGroupUrl }),

    showProfile: false,
    setShowProfile: (showProfile) => set({ showProfile }),
}));