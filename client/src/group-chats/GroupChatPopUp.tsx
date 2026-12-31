import Loading from "../loading/Loading";
import { ArrowLeft, File, SendIcon, Settings2 } from "lucide-react";
import { useGroupChatStore } from "./useGroupChatStore";
import MessageList from "./MessageList";
import { useGroupProfileStore } from "../groups/useGroupProfileStore";
import { useGroupMemberStore } from "../group-members/useGroupMemberStore";
import type { IGroupChatPopUp } from "./group-chat_model";
import { useEffect } from "react";
import cn from "../cores/cn_core";

export default function GroupChatPopUp(props: IGroupChatPopUp) {
    const setOpenPopUpOption = useGroupChatStore((state) => state.setOpenPopUpOption);
    const setShowGroupChatPopUp = useGroupChatStore((state) => state.setShowGroupChatPopUp);
    
    const setShowGroupChatFilesPopUp = useGroupChatStore((state) => state.setShowGroupChatFilesPopUp);
    const setShowGroupChatFilePreviewPopUp = useGroupChatStore((state) => state.setShowGroupChatFilePreviewPopUp);
    
    const groupMessage = useGroupChatStore((state) => state.groupMessage);
    const setGroupMessage = useGroupChatStore((state) => state.setGroupMessage);
    
    const chosenMessageFromGroup = useGroupChatStore((state) => state.chosenMessageFromGroup);
    const setChosenMessageFromGroup = useGroupChatStore((state) => state.setChosenMessageFromGroup);

    const chosenMessageIdsFromGroup = useGroupChatStore((state) => state.chosenMessageIdsFromGroup);
    
    const selectMode = useGroupChatStore((state) => state.selectMode);
    const setSelectMode = useGroupChatStore((state) => state.setSelectMode);

    const resetChosenMessageIdsFromGroup = useGroupChatStore((state) => state.resetChosenMessageIdsFromGroup);
    
    const setShowMemberPopUp = useGroupMemberStore((state) => state.setShowMemberPopUp);

    const setShowProfile = useGroupProfileStore((state) => state.setShowProfile);

    useEffect(() => {
        if (
            selectMode && 
            chosenMessageFromGroup && 
            chosenMessageIdsFromGroup.length === 1 &&
            chosenMessageFromGroup.message !== "This message has been deleted"
        ) {
            setGroupMessage(chosenMessageFromGroup.message);
        } else {
            setGroupMessage("");
        }
    }, [selectMode, chosenMessageIdsFromGroup, chosenMessageFromGroup, setGroupMessage]);

    function sendMessageToGroup(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (props.group_chat.isProcessing) return;

        if (selectMode && chosenMessageFromGroup) {
            if (!groupMessage.trim() || groupMessage.trim() === chosenMessageFromGroup.message) {
                setChosenMessageFromGroup(null);
                setGroupMessage("-");
                setSelectMode(false);
                resetChosenMessageIdsFromGroup();
                return;
            }

            props.group_chat.changeChosenMessageMt.mutate(chosenMessageFromGroup.id);
            return;
        }

        props.group_chat.sendChatToGroup.mutate();
    }

    function seeJoinedGroup() {
        setShowGroupChatPopUp(false);
        setShowMemberPopUp(false);
        setShowProfile(false);
        setShowGroupChatFilesPopUp(false);
        setShowGroupChatFilePreviewPopUp(false);
    }

    function seeProfileGroup() {
        setShowGroupChatPopUp(false);
        setShowMemberPopUp(false);
        setShowProfile(true);
        setShowGroupChatFilesPopUp(false);
        setShowGroupChatFilePreviewPopUp(false);
    }

    function seeFilePreview() {
        setShowGroupChatPopUp(false);
        setShowMemberPopUp(false);
        setShowProfile(false);
        setShowGroupChatFilesPopUp(false);
        setShowGroupChatFilePreviewPopUp(true);
    }
    
    return (
        <section className="h-full flex flex-col w-full">
            <header className="bg-zinc-800 flex justify-between p-2.5">
                <button 
                    className="flex-row flex items-center gap-2.5 cursor-pointer disabled:cursor-not-allowed"
                    disabled={props.group_chat.isProcessing}
                    onClick={seeProfileGroup}
                    type="button"
                >
                    {props.group.group_profile_picture !== "-" ? (
                        <div className="w-8 h-8 rounded-full">
                            <img
                                className="w-full h-full object-cover rounded-full"
                                alt={`${props.group.group_name}-picture`}
                                src={props.group.group_profile_picture}
                            />
                        </div>
                    ) : (
                        <div className="bg-amber-400 flex justify-center items-center w-8 h-8 rounded-full">
                            <p className="text-olive-800 font-medium">
                                {props.group ? props.group.group_name[0] : "-"}
                            </p>
                        </div>
                    )}
                    <h3 className="text-white text-base text-left font-medium">
                        {props.group ? props.group.group_name : "-"}
                    </h3>
                </button>
                <section className="flex gap-2">
                    <button 
                        className="text-base font-medium cursor-pointer disabled:cursor-not-allowed text-white"
                        disabled={props.group_chat.isProcessing}
                        onClick={() => setOpenPopUpOption(true)}
                        type="button"
                    >
                        <Settings2 size={22}/>
                    </button>
                    <button 
                        className="text-base font-medium cursor-pointer disabled:cursor-not-allowed text-white"
                        disabled={props.group_chat.isProcessing}
                        onClick={seeJoinedGroup}
                        type="button"
                    >
                        <ArrowLeft size={22}/>
                    </button>
                </section>
            </header>
            <main className="h-full overflow-y-auto p-2.5 flex flex-col w-full">
                {props.group_chat.isLoading ? (
                    <div className="flex justify-center items-center bg-white h-full">
                        <Loading/>
                    </div>
                ) : props.group_chat.error ? (
                    <div className="flex justify-center items-center h-full">
                        <div className="text-gray-700 font-medium text-center">
                            {props.group_chat.error.message}
                        </div>
                    </div>
                ) : (
                    <MessageList 
                        chats={props.group_chat.chats}
                        fetchNextPage={props.group_chat.fetchNextPage}
                        hasNextPage={props.group_chat.hasNextPage}
                        isFetchingNextPage={props.group_chat.isFetchingNextPage}
                        isProcessing={props.group_chat.isProcessing}
                    />
                )}
                <form 
                    className={cn(
                        "overflow-y-auto relative flex",
                        "bg-white border border-gray-400", 
                        "p-2 w-full h-[20%] items-center gap-2"
                    )}
                    onSubmit={sendMessageToGroup}
                >
                    <textarea
                        className="outline-0 w-full h-full resize-none pr-12"
                        id="message"
                        name="message"
                        onChange={(event) => setGroupMessage(event.target.value)}
                        value={groupMessage}
                    />
                    <section className="flex flex-col gap-1.5">
                        <button
                            className="text-blue-500 font-medium cursor-pointer disabled:cursor-not-allowed"
                            disabled={props.group_chat.isProcessing}
                            type="submit"
                        >
                            <SendIcon size={22}/>
                        </button>
                        <button 
                            className="text-blue-500 font-medium cursor-pointer disabled:cursor-not-allowed"
                            disabled={props.group_chat.isProcessing}
                            onClick={seeFilePreview}
                            type="button"
                        >
                            <File size={22}/>
                        </button>
                    </section>
                </form>
            </main>
        </section>
    );
}