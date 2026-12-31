import Loading from "../loading/Loading";
import Navbar from "../navbar/Navbar";
import { useEffect } from "react";
import { useMessageStore } from "../alert/useMessageStore";
import Alert from "../alert/Alert";
import GroupList from "./GroupList";
import useGroupProfileService from "./useGroupProfileService";
import useGroupChatService from "../group-chats/useGroupChatService";
import useGroupMemberService from "../group-members/useGroupMemberService";
import { useGroupChatStore } from "../group-chats/useGroupChatStore";
import PopUpOption from "../group-chats/PopUpOption";
import GroupChatPopUp from "../group-chats/GroupChatPopUp";
import { useGroupMemberStore } from "../group-members/useGroupMemberStore";
import GroupMemberPopUp from "../group-members/GroupMemberPopUp";
import { useGroupProfileStore } from "./useGroupProfileStore";
import GroupProfilePopUp from "./GroupProfilePopUp";
import GroupChatFilesPopUp from "../group-chats/GroupChatFilesPopUp";
import GroupChatFilesPreviewPopUp from "../group-chats/GroupChatFilesPreviewPopUp";

export default function AvailableGroup() {
    const groupId = useGroupChatStore((state) => state.groupId);

    const message = useMessageStore((state) => state.message);
    const setMessage = useMessageStore((state) => state.setMessage);

    const openPopUpOption = useGroupChatStore((state) => state.openPopUpOption);
    const chosenMessageIdsFromGroup = useGroupChatStore((state) => state.chosenMessageIdsFromGroup);

    const showGroupChatPopUp = useGroupChatStore((state) => state.showGroupChatPopUp);

    const showGroupChatFilesPopUp = useGroupChatStore((state) => state.showGroupChatFilesPopUp);
    const showGroupChatFilePreviewPopUp = useGroupChatStore((state) => state.showGroupChatFilePreviewPopUp);
    
    const showMemberPopUp = useGroupMemberStore((state) => state.showMemberPopUp);

    const showProfile = useGroupProfileStore((state) => state.showProfile);

    const groupChat = useGroupChatService();
    const groupProfile = useGroupProfileService();
    const groupMember = useGroupMemberService();
    
    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => setMessage(null), 1500);
            return () => clearTimeout(timer);
        }
    }, [message, setMessage]);

    return (
        <section className="flex md:flex-row flex-col gap-2 p-2 h-dvh relative z-10">
            {message ? <Alert message={message}/> : null}
            <Navbar isProcessing={groupChat.isProcessing || groupMember.isProcessing || groupProfile.isProcessing}/>
            {!openPopUpOption ? null : (
                <PopUpOption
                    isProcessing={groupChat.isProcessing}
                    clearAll={groupChat.clearAllMessageFromGroupMt}
                    chosenMessageIds={chosenMessageIdsFromGroup}
                    clearChosen={groupChat.clearChosenMessageFromGroupMt}
                    deleteAll={groupChat.deleteAllMessagesFromGroupMt}
                    deleteChosen={groupChat.deleteChosenMessagesFromGroupMt}
                />
            )}
            <main className="md:w-3/4 w-full h-full flex flex-col inset-shadow-sm inset-shadow-gray-400 border border-gray-400 overflow-y-auto">
                {groupProfile.showJoinedGroup.isLoading ? (
                    <div className="flex justify-center items-center h-full">
                        <Loading/>
                    </div>
                ) : groupProfile.showJoinedGroup.error ?(
                    <div className="flex justify-center items-center h-full">
                        <div className="text-gray-700 font-medium text-center">
                            {groupProfile.showJoinedGroup.error.message}
                        </div>
                    </div>
                ) : groupId && groupId !== "" && showGroupChatPopUp ? (
                    <GroupChatPopUp 
                        group_chat={{
                            changeChosenMessageMt: groupChat.changeChosenMessageMt,
                            chats: groupChat.showAllGroupMessages.data ? 
                            groupChat.showAllGroupMessages.data.pages.flatMap(page => page).reverse() : [],
                            
                            fetchNextPage: groupChat.showAllGroupMessages.fetchNextPage,
                            hasNextPage: groupChat.showAllGroupMessages.hasNextPage,
                            isFetchingNextPage: groupChat.showAllGroupMessages.isFetchingNextPage,
                            isLoading: groupChat.showAllGroupMessages.isLoading,
                            error: groupChat.showAllGroupMessages.error,
                            isProcessing: groupChat.isProcessing || groupMember.isProcessing || groupProfile.isProcessing,
                            sendChatToGroup: groupChat.sendChatToGroup
                        }} 
                        group={{
                            id: groupProfile.showGroupDetail.data ?
                            groupProfile.showGroupDetail.data.id : "-",

                            group_profile_picture: groupProfile.showGroupDetail.data ?
                            groupProfile.showGroupDetail.data.group_profile_picture : "",

                            group_name: groupProfile.showGroupDetail.data ?
                            groupProfile.showGroupDetail.data.group_name : "-"
                        }}
                    />
                ) : groupId && groupId !== "" && showMemberPopUp ? (
                    <GroupMemberPopUp 
                        data={
                            groupMember.showGroupMembers.data ? 
                            groupMember.showGroupMembers.data.pages.flat() : []
                        }
                        error={groupMember.showGroupMembers.error}
                        fetchNextPage={groupMember.showGroupMembers.fetchNextPage}
                        hasNextPage={groupMember.showGroupMembers.hasNextPage}
                        isFetchingNextPage={groupMember.showGroupMembers.isFetchingNextPage}
                        isLoading={groupMember.showGroupMembers.isLoading}
                        isOwnData={groupMember.isGroupOwner.data ? groupMember.isGroupOwner.data : false}
                        kickMemberMt={groupMember.kickMemberMt}
                        isProcessing={
                            groupChat.isProcessing || 
                            groupMember.isProcessing || 
                            groupProfile.isProcessing
                        }
                    />
                ) : groupId && groupId !== "" && showProfile ? (
                    <GroupProfilePopUp 
                        groupMember={{
                            leftGroupMt: groupMember.leftGroupMt
                        }} 
                        group={{
                            id: groupProfile.showGroupDetail.data ? 
                            groupProfile.showGroupDetail.data.id : "-",
                            
                            changeGroupMt: groupProfile.changeGroupMt,

                            created_at: groupProfile.showGroupDetail.data ? 
                            groupProfile.showGroupDetail.data.created_at : new Date(),

                            deleteGroupMt: groupProfile.deleteGroupMt,
                            deleteGroupProfilePictureMt: groupProfile.deleteGroupProfilePictureMt,

                            group_description: groupProfile.showGroupDetail.data ? 
                            groupProfile.showGroupDetail.data.group_description : "-",

                            error: groupProfile.showGroupDetail.error,
                            fileInputRef: groupProfile.fileInputRef,
                            handleImagePreview: groupProfile.handleImagePreview,

                            group_profile_picture: groupProfile.showGroupDetail.data ?
                            groupProfile.showGroupDetail.data.group_profile_picture : "",
                            
                            group_name: groupProfile.showGroupDetail.data ? 
                            groupProfile.showGroupDetail.data.group_name : "-",

                            isLoading: groupProfile.showGroupDetail.isLoading,
                            isOwnData: groupMember.isGroupOwner.data ? groupMember.isGroupOwner.data : false,
                        }} 
                        
                        isProcessing={groupChat.isProcessing || groupMember.isProcessing || groupProfile.isProcessing}
                    />
                ) : groupId && groupId !== "" && showGroupChatFilesPopUp ? (
                    <GroupChatFilesPopUp 
                        error={groupChat.showFilesThatSentToGroup.error} 
                        files={groupChat.showFilesThatSentToGroup.data ? groupChat.showFilesThatSentToGroup.data.files : []}
                        isLoading={groupChat.showFilesThatSentToGroup.isLoading} 
                        isProcessing={groupChat.isProcessing || groupMember.isProcessing || groupProfile.isProcessing}
                    />
                ) : groupId && groupId !== "" && showGroupChatFilePreviewPopUp ? (
                    <GroupChatFilesPreviewPopUp 
                        handleMediaPreview={groupChat.handleMediaPreview} 
                        inputMediaRef={groupChat.inputMediaRef} 
                        isProcessing={groupChat.isProcessing || groupMember.isProcessing || groupProfile.isProcessing} 
                        sendChatToGroup={groupChat.sendChatToGroup}
                    />
                ) : (
                    <GroupList
                        fetchNextPage={groupProfile.showJoinedGroup.fetchNextPage}
                        hasNextPage={groupProfile.showJoinedGroup.hasNextPage}
                        isFetchingNextPage={groupProfile.showJoinedGroup.isFetchingNextPage}
                        isProcessing={groupChat.isProcessing || groupMember.isProcessing || groupProfile.isProcessing}
                        groups={groupProfile.showJoinedGroup.data ? groupProfile.showJoinedGroup.data.pages.flat() : []}
                    />
                )}
            </main>
        </section>
    );
}