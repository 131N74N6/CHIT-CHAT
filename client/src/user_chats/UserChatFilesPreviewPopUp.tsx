import { MessageCircle, FilesIcon, SendIcon, X } from "lucide-react";
import FileViewer from "./FileViewer";
import cn from "../cores/cn_core";
import { useUserChatStore } from "./useUserChatStore";
import type { IUserChatFilesPreviewPopUp } from "./user-chat_model";
import { useUserStore } from "../users/useUserStore";

export default function UserChatFilesPreviewPopUp(props: IUserChatFilesPreviewPopUp) {
    const text = useUserChatStore((state) => state.message);
    const setText = useUserChatStore((state) => state.setText);

    const chosenFiles = useUserChatStore((state) => state.chosenFiles);
    const removeOneFile = useUserChatStore((state) => state.removeOneFile);
    
    const setShowUserChatPopUp = useUserChatStore((state) => state.setShowUserChatPopUp);
    const setShowUserChatFilesPopUp = useUserChatStore((state) => state.setShowUserChatFilesPopUp);
    const setShowUserMedia = useUserChatStore((state) => state.setShowUserMedia);
    const setShowUserProfilePopUp = useUserStore((state) => state.setShowUserProfilePopUp);

    const seeUserChat = () => {
        setShowUserMedia(false);
        setShowUserChatPopUp(true);
        setShowUserChatFilesPopUp(false);
        setShowUserProfilePopUp(false);
    }

    return (
        <form 
            className="flex flex-col h-full gap-2.5 p-2.5 w-full inset-shadow-sm inset-shadow-gray-400 border border-gray-400 overflow-y-auto"
            onSubmit={(event: React.SubmitEvent<HTMLFormElement>) => {
                event.preventDefault();
                props.sendMessageMt.mutate();
            }}
        >
            <input
                className="hidden"
                id="user-chat-file"
                multiple
                name="user-chat-file"
                onChange={props.handleMediaPreview}
                ref={props.inputMediaRef}
                type="file"
            />
            <div 
                className="border border-dashed cursor-pointer border-gray-600 h-[80%] overflow-y-auto" 
                onClick={() => props.inputMediaRef.current?.click()}
            >
                {chosenFiles.length > 0 ? (
                    <div className="rounded p-2 grid gap-2 lg:grid-cols-4 md:grid-cols-3 grid-cols-2">
                        {chosenFiles.map((chosenFile, index) => {
                            return (
                                <div className=" relative group">
                                    <FileViewer
                                        file={chosenFile.file}
                                        file_type={chosenFile.file_type}
                                        file_name={chosenFile.file_type}
                                        key={`file-for-user-${index}`}
                                        url={chosenFile.url}
                                    />
                                    <button
                                        className={cn(
                                            "transition-opacity duration-300 ease-in-out cursor-pointer absolute top-1 right-1", 
                                            "text-white font-medium bg-red-600 w-6 h-6 rounded-full flex justify-center items-center"
                                        )}
                                        disabled={props.isProcessing}
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            removeOneFile(chosenFile.file_name)
                                        }}
                                        type="button"
                                    >
                                        <X size={14}/>
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="flex h-full justify-center items-center">
                        <div className="flex flex-col gap-2.5">
                            <div className="text-xl text-gray-500 font-medium text-center">Click here to select files</div>
                            <div className="text-gray-500 font-medium flex justify-center"><FilesIcon size={32}/></div>
                        </div>
                    </div>
                )}
            </div>
            <div className="flex relative flex-col gap-2 p-2 border overflow-y-auto border-dashed border-gray-400 h-[20%] rounded">
                <textarea
                    className="focus:outline-0 outline-0 w-full h-full resize-none pr-12"
                    id="message"
                    name="message"
                    onChange={(event) => setText(event.target.value)}
                    value={text}
                />
                <div className="absolute bottom-2 right-2 top-2 flex items-center bg-white">
                    <div className="flex flex-col gap-2.5">
                        <button
                            className="text-blue-500 font-medium cursor-pointer disabled:cursor-not-allowed"
                            disabled={props.isProcessing}
                            type="submit"
                        >
                            <SendIcon size={22}/>
                        </button>
                        <button 
                            className="text-blue-500 font-medium cursor-pointer disabled:cursor-not-allowed"
                            disabled={props.isProcessing}
                            onClick={seeUserChat}
                            type="button"
                        >
                            <MessageCircle size={22}/>
                        </button>
                    </div>
                </div>
            </div>
        </form>
    );
}
