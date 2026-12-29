import { create } from "zustand";
import type { IUserChatState } from "./user-chat_model";
import { persist } from "zustand/middleware";

export const useUserChatStore = create<IUserChatState>()(persist((set) => ({
    chosenFiles: [],
    setChosenFiles: (chosenFile) => set((state) => ({ 
        chosenFiles: typeof chosenFile === 'function' ? chosenFile(state.chosenFiles) : chosenFile 
    })),

    chosenMessage: null,
    setChosenMessage: (chosenMessage) => set({ chosenMessage }),

    chosenMessageId: "",
    setChosenMessageId: (chosenMessageId) => set({ chosenMessageId }),

    chosenMessageIds: [],
    resetChosenMessageIds: () => set({ 
        chosenMessage: null,
        chosenMessageId: "",
        chosenMessageIds: []
    }),
    setChosenMessageIds: (messageId: string) => set((state) => ({
        chosenMessageIds: state.chosenMessageIds.includes(messageId) ?
        state.chosenMessageIds.filter(chosenMessageId => chosenMessageId !== messageId) : 
        [...state.chosenMessageIds, messageId]
    })),

    receiverId: "",
    setReceiverId: (receiverId) => set({ receiverId }),

    removeOneFile: (filename) => set((state) => ({
        chosenFiles: state.chosenFiles.filter((chosenFile) => chosenFile.file_name !== filename)
    })),
    
    resetChatState: () => {
        set({
            chosenMessage: null,
            chosenMessageId: "",
            chosenMessageIds: [],
            selectMode: false,
            chosenFiles: [], 
            receiverId: "",
            showUserChatFilesPopUp: false,
            showUserMedia: false,
            showUserChatPopUp: false,
            message: "", 
            openPopUpOption: false
        })
    },

    openPopUpOption: false,
    setOpenPopUpOption: (openPopUpOption) => set({ openPopUpOption }),
    
    selectMode: false,
    setSelectMode: (selectMode) => set({ selectMode }),

    showUserChatFilesPopUp: false,
    setShowUserChatFilesPopUp: (showUserChatFilesPopUp) => set({ showUserChatFilesPopUp }),

    showUserMedia: false,
    setShowUserMedia: (showUserMedia) => set({ showUserMedia }),

    showUserChatPopUp: false,
    setShowUserChatPopUp: (showUserChatPopUp) => set({ showUserChatPopUp }),

    message: "",
    setText: (message) => set({ message }),
}), {
    name: "user_chats",
    partialize: (state) => ({ 
        chosenMessageId: state.chosenMessageId,
        receiverId: state.receiverId
    })}
));