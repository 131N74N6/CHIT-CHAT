import { FileIcon } from "lucide-react";
import type { IGroupMessageData } from "./group-chat_model";
import cn from "../cores/cn_core";
import { useGroupChatStore } from "./useGroupChatStore";
import { useUserChatStore } from "../user_chats/useUserChatStore";
import { useGroupMemberStore } from "../group-members/useGroupMemberStore";
import { useGroupProfileStore } from "../groups/useGroupProfileStore";
import { useUserStore } from "../users/useUserStore";
import { useNavigate } from "@tanstack/react-router";

export default function MessageBubble(props: IGroupMessageData) {
    const navigate = useNavigate();
    
    const setShowGroupChatFilesPopUp = useGroupChatStore((state) => state.setShowGroupChatFilesPopUp);
    const setShowGroupChatFilePreviewPopUp = useGroupChatStore((state) => state.setShowGroupChatFilePreviewPopUp);

    const chosenMessageIdsFromGroup = useGroupChatStore((state) => state.chosenMessageIdsFromGroup);
    const setChosenMessageIdsFromGroup = useGroupChatStore((state) => state.setChosenMessageIdsFromGroup);

    const setGroupMessageId = useGroupChatStore((state) => state.setGroupMessageId);
    const setShowGroupChatPopUp = useGroupChatStore((state) => state.setShowGroupChatPopUp);

    const selectMode = useGroupChatStore((state) => state.selectMode);

    const setChosenMessageFromGroup = useGroupChatStore((state) => state.setChosenMessageFromGroup);

    const setReceiverId = useUserChatStore((state) => state.setReceiverId);
        
    const setShowMemberPopUp = useGroupMemberStore((state) => state.setShowMemberPopUp);

    const setShowProfile = useGroupProfileStore((state) => state.setShowProfile);

    const setShowUserMedia = useUserChatStore((state) => state.setShowUserMedia);
    const setShowUserChatPopUp = useUserChatStore((state) => state.setShowUserChatPopUp);
    const setShowUserChatFilesPopUp = useUserChatStore((state) => state.setShowUserChatFilesPopUp);
    
    const setShowUserProfilePopUp = useUserStore((state) => state.setShowUserProfilePopUp);

    const isSelected = chosenMessageIdsFromGroup.includes(props.chat.id);

    function closeUserChatPopUp() {
        setShowUserMedia(false);
        setShowUserChatPopUp(false);
        setShowUserChatFilesPopUp(false);
        setShowUserProfilePopUp(false);
    }

    function seeGroupChatFiles() {
        setGroupMessageId(props.chat.id);
        setShowGroupChatPopUp(false);
        setShowMemberPopUp(false);
        setShowProfile(false);
        setShowGroupChatFilesPopUp(false);
        setShowGroupChatFilePreviewPopUp(true);
    }

    function seeUserChat() {
        navigate({ to: "/home" });
        setReceiverId(props.chat.sender_id);
        setShowUserMedia(false);
        setShowUserChatPopUp(true);
        setShowUserChatFilesPopUp(false);
        setShowUserProfilePopUp(false);
    }

    function selectMessage() {
        if (!selectMode) return;

        setChosenMessageIdsFromGroup(props.chat.id);
        
        if (props.own) {
            setChosenMessageFromGroup(props.chat);
        } else {
            setChosenMessageFromGroup(null);
        }
    }

    return (
        <div 
            className={cn(
                "flex flex-col gap-1 p-2.5 transition-all duration-200 w-[60%]",
                props.own ? "ml-[40%] bg-blue-800 text-white rounded-t-2xl rounded-bl-2xl" : 
                "mr-[50%] bg-gray-300 text-gray-900 rounded-t-2xl rounded-br-2xl",
                selectMode ? "cursor-pointer hover:opacity-80" : "",
                isSelected ? "border-2 border-orange-600 bg-orange-50 text-gray-900" : ""
            )}
            onClick={selectMessage}
        >
            {props.chat.files_total > 0 ? (
                <div className={`cursor-pointer ${props.own ? "bg-blue-600" : "bg-gray-200"} p-2 rounded-md`}>
                    <div 
                        className="items-center gap-2.5 flex" 
                        onClick={seeGroupChatFiles}
                    >
                        <FileIcon size={16}/>
                        <div>{props.chat.files_total} files</div>
                    </div>
                </div>
            ) : null}
            <button 
                className="text-left font-medium text-[0.7rem] cursor-pointer disabled:cursor-not-allowed" 
                disabled={props.isProcessing}
                onClick={() => {
                    if (props.own) {
                        navigate({ to: "/profile" });
                        closeUserChatPopUp();
                    } else {
                        seeUserChat();
                    }
                }}
                type="button"
            >
                {props.chat.sender_name}
            </button>
            <div className="wrap-break-word font-medium text-base">
                {props.chat.message}
            </div>
            {new Date(props.chat.created_at).getSeconds() === new Date(props.chat.updated_at).getSeconds() ? (
                <div className="wrap-break-word font-medium text-[14px]">
                    Sent: {new Date(props.chat.created_at).toLocaleString()}
                </div>
            ) : (
                <div className="flex flex-col gap-1">
                    <div className="wrap-break-word font-medium text-[14px]">
                        Sent: {new Date(props.chat.created_at).toLocaleString()}
                    </div>
                    <div className="wrap-break-word font-medium text-[14px]">
                        Edited: {new Date(props.chat.updated_at).toLocaleString()}
                    </div>
                </div>
            )}
        </div>
    );
}