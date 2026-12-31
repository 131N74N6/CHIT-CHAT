import { useNavigate } from "@tanstack/react-router";
import type { UserData } from "./user_model";
import cn from "../cores/cn_core";
import { useUserChatStore } from "../user_chats/useUserChatStore";
import { useUserStore } from "./useUserStore";

export default function UserData(props: UserData) {
    const navigate = useNavigate();
    const setReceiverId = useUserChatStore((state) => state.setReceiverId);
    
    const setShowUserChatPopUp = useUserChatStore((state) => state.setShowUserChatPopUp);
    const setShowUserChatFilesPopUp = useUserChatStore((state) => state.setShowUserChatFilesPopUp);
    const setShowUserMedia = useUserChatStore((state) => state.setShowUserMedia);

    const setShowUserProfilePopUp = useUserStore((state) => state.setShowUserProfilePopUp);

    function seeUserChatPopUp() {
        setReceiverId(props.user.id);
        setShowUserMedia(false);
        setShowUserChatPopUp(true);
        setShowUserChatFilesPopUp(false);
        setShowUserProfilePopUp(false);
        navigate({ to: "/home" });
    }

    return (
        <div 
            className="flex cursor-pointer p-1.5 items-center gap-1.5"
            onClick={seeUserChatPopUp}
        >
            <div className={"w-10 h-10 rounded-full"}>
                {props.user.image && props.user.image_public_id && 
                props.user.image_public_id !== "-" && 
                props.user.image && props.user.image !== "-" ?  (
                    <div className="w-full h-full">
                        <img 
                            className="w-full h-full object-cover rounded-full" 
                            src={props.user.image} 
                            alt={props.user.image_public_id}
                        />
                    </div>
                ) : (
                    <div className={cn(
                        "w-full h-full rounded-full bg-purple-500 text-white", 
                        "font-medium text-lg flex items-center justify-center"
                    )}>
                        {props.user.name[0]}
                    </div>
                )}
            </div>
            <div className="text-gray-950 font-medium">{props.user.name}</div>
        </div>
    );
}