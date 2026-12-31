import { useNavigate } from "@tanstack/react-router";
import cn from "../cores/cn_core";
import { UserMinus2 } from "lucide-react";
import { useUserChatStore } from "../user_chats/useUserChatStore";
import { useUserStore } from "../users/useUserStore";
import { useGroupChatStore } from "../group-chats/useGroupChatStore";
import { useGroupMemberStore } from "../group-members/useGroupMemberStore";
import { useGroupProfileStore } from "../groups/useGroupProfileStore";
import type { IGroupMemberData } from "./group-member_model";

export default function GroupMemberData(props: IGroupMemberData) {
    const navigate = useNavigate();
    const setReceiverId = useUserChatStore((state) => state.setReceiverId);
    
    const setShowUserChatPopUp = useUserChatStore((state) => state.setShowUserChatPopUp);
    const setShowUserChatFilesPopUp = useUserChatStore((state) => state.setShowUserChatFilesPopUp);
    const setShowUserMedia = useUserChatStore((state) => state.setShowUserMedia);

    const setShowUserProfilePopUp = useUserStore((state) => state.setShowUserProfilePopUp);

    const setShowGroupChatPopUp = useGroupChatStore((state) => state.setShowGroupChatPopUp);
    const setShowGroupChatFilesPopUp = useGroupChatStore((state) => state.setShowGroupChatFilesPopUp);
    const setShowGroupChatFilePreviewPopUp = useGroupChatStore((state) => state.setShowGroupChatFilePreviewPopUp);

    const setShowMemberPopUp = useGroupMemberStore((state) => state.setShowMemberPopUp);

    const setShowProfile = useGroupProfileStore((state) => state.setShowProfile);

    function closeUserChatPopUp() {
        setShowUserMedia(false);
        setShowUserChatPopUp(false);
        setShowUserChatFilesPopUp(false);
        setShowUserProfilePopUp(false);
    }

    function seeUserChatPopUp() {
        setReceiverId(props.member.user_id);
        setShowUserMedia(false);
        setShowUserChatPopUp(true);
        setShowUserChatFilesPopUp(false);
        setShowUserProfilePopUp(false);
        navigate({ to: "/home" });
    }

    function closeGroupMember() {
        setShowGroupChatPopUp(false);
        setShowMemberPopUp(false);
        setShowProfile(false);
        setShowGroupChatFilesPopUp(false);
        setShowGroupChatFilePreviewPopUp(true);
    }

    function seeUserProfile() {
        if (props.isOwnData) {
            navigate({ to: "/profile" });
            closeUserChatPopUp();
        } else {
            closeGroupMember();
            seeUserChatPopUp();
        }
    }
    
    return (
        <div className="justify-between items-center flex">
            <div className="flex gap-2 items-center cursor-pointer" onClick={seeUserProfile}>
                <div className={cn("w-10 h-10 rounded-full")}>
                    {props.member.user_profile_picture !== "-" ? (
                        <div className="w-full h-full">
                            <img 
                                className="w-full h-full object-cover rounded-full" 
                                src={props.member.user_profile_picture} 
                                alt={props.member.username}
                            />
                        </div>
                    ) : (
                        <div className={cn(
                            "w-full h-full rounded-full bg-purple-500 text-white", 
                            "font-medium text-lg flex items-center justify-center"
                        )}>
                            {props.member.username[0]}
                        </div>
                    )}
                </div>
                <div className="text-gray-950 font-medium">{props.member.username}</div>
            </div>
            {props.isOwnData === true ? (
                <button
                    className={cn(
                        "text-gray-700 hover:text-gray-400 transition-colors", 
                        "cursor-pointer disabled:cursor-not-allowed font-medium"
                    )}
                    disabled={props.isProcessing}
                    onClick={() => props.kickMemberMt.mutate(props.member.id)}
                    type="button"
                >
                    <UserMinus2 size={22}/>
                </button>
            ) : null}
        </div>
    );
}