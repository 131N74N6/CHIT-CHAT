import { TUserChat } from "./user-chat.model";
import userChatRepository from "./user-chat.repository";
import { ChitChatApiError } from "../errors/error.service";
import uploadToCloudinary from "../cloudinary/cloudinary.service";
import { v2 } from "cloudinary";
import { CloudinaryUploadResult } from "../cloudinary/cloudinary.model";

class UserChatService {
    async changeMessage(props: TUserChat["schema"]["changeResult"]) {
        const message = await userChatRepository.findOneMessage(props.id);
        if (!message) throw new ChitChatApiError(404, "message not found");

        if (message.sender_id !== props.sender_id) {
            throw new ChitChatApiError(403, "you are not allowed to change this message");
        }

        await userChatRepository.changeMessage(props);
    }

    async clearAllMessages(props: Pick<TUserChat["schema"]["filtered"], "receiver_id" | "sender_id">) {
        const chats = await userChatRepository.findAllMessages(props);
        if (chats.length === 0) throw new ChitChatApiError(404, "Message not found");
        
        await this.executeClearProccess({ 
            chats: chats,
            receiverId: props.receiver_id,
            senderId: props.sender_id
        });
    }

    async clearChosenMessages(props: Pick<TUserChat["schema"]["filtered"], "message_ids" | "receiver_id" | "sender_id">) {
        const chats = await userChatRepository.findAllMessagesByIds(props.message_ids);
        if (chats.length === 0) throw new ChitChatApiError(404, "messages not found");

        await this.executeClearProccess({ 
            chats: chats,
            receiverId: props.receiver_id,
            senderId: props.sender_id
        });
    }

    async deleteAllMessages(props: Pick<TUserChat["schema"]["filtered"], "receiver_id" | "sender_id">) {
        const chats = await userChatRepository.findAllMessages(props);
        if (chats.length === 0) throw new ChitChatApiError(404, "messages not found");

        await this.executeDeleteProccess({
            chats: chats,
            receiverId: props.receiver_id,
            senderId: props.sender_id
        });
    }

    async deleteChosenMessages(props: Pick<TUserChat["schema"]["filtered"], "message_ids" | "receiver_id" | "sender_id">) {
        const chats = await userChatRepository.findAllMessagesByIds(props.message_ids);
        if (chats.length === 0) throw new ChitChatApiError(404, "messages not found");

        await this.executeDeleteProccess({
            chats: chats,
            receiverId: props.receiver_id,
            senderId: props.sender_id
        });
    }

    private async executeClearProccess(props: TUserChat["ExecuteDeleteProccess"]) {
        await this.executeDeletions({
            chatsToDeletePermanently: props.chats.filter((chat) => {
                return chat.hidden_for.some((id) => id === props.receiverId);
            }),
            chatsToDeleteTemporarily: [],
            chatsToHide: props.chats.filter((chat) => {
                return !chat.hidden_for.some((id) => id === props.receiverId);
            }),
            senderId: props.senderId
        });
    }

    private async executeDeleteProccess(props: TUserChat["ExecuteDeleteProccess"]) {
        const alreadyHideMessage = (chat: TUserChat["schema"]["data"]) => chat.hidden_for.includes(props.receiverId);
        const hasDeleted = (chat: TUserChat["schema"]["data"]) => chat.message === "This message has been deleted";
        const ownMessage = (chat: TUserChat["schema"]["data"]) => chat.sender_id === props.senderId;

        await this.executeDeletions({
            chatsToDeletePermanently: props.chats.filter(alreadyHideMessage),
            chatsToDeleteTemporarily: props.chats.filter((chat) => {
                return !alreadyHideMessage(chat) && ownMessage(chat) && !hasDeleted(chat);
            }),
            chatsToHide: props.chats.filter((chat) => {
                return !alreadyHideMessage(chat) && (!ownMessage(chat) || hasDeleted(chat));
            }),
            senderId: props.senderId
        });
    }

    private async executeDeletions(props: TUserChat["ExecuteDelete"]) {
        const operations: Promise<unknown>[] = [];

        this.executeMediaDeletions({ 
            chats: props.chatsToDeletePermanently, 
            deleteFn: (ids) => userChatRepository.deleteAllMessagesPermanently(ids),
            operations: operations
        });

        this.executeMediaDeletions({
            chats: props.chatsToDeleteTemporarily, 
            deleteFn: (ids) => userChatRepository.deleteAllMessagesTemporary(ids),
            operations: operations
        });

        if (props.chatsToHide.length > 0) {
            const ids = props.chatsToHide.map((chat) => chat.id);
            operations.push(userChatRepository.hideAllMessage(props.senderId, ids));
        }

        if (operations.length > 0) await Promise.all(operations);
    }

    private executeMediaDeletions (props: TUserChat["ExecuteMediaDelete"]) {
        if (props.chats.length === 0) return;

        const ids = props.chats.map((chat) => chat.id);
        const selectedFiles = props.chats.flatMap((chat) => chat.files ?? []);

        for (const media of selectedFiles) {
            props.operations.push(
                v2.uploader
                .destroy(media.public_id, { resource_type: media.resource_type })
                .catch(() => {
                    throw new ChitChatApiError(502, `failed to delete media ${media.file_name} from storage`);
                })
            );
        }

        props.operations.push(props.deleteFn(ids));
    }

    async getAllMessages(props: Omit<TUserChat["schema"]["filtered"], "message_ids">) {
        return await userChatRepository.getAllMessages(props);
    }

    async getChosenMessageFiles(message_id: string) {
        const message = await userChatRepository.getChosenMessageFiles(message_id);
        if (!message) throw new ChitChatApiError(404, "Files not found");
        return message;
    }

    async sendMessage(props: TUserChat["schema"]["addRaw"]) {
        const files = props.files ?? [];
        const filesTotal = files.length;
        const uploaded: CloudinaryUploadResult[] = [];

        try {
            await Promise.all(files.map(async (file) => {
                let selectedFile: CloudinaryUploadResult;
                try {
                    selectedFile = await uploadToCloudinary({
                        file_buffer: file.buffer,
                        folder_name: "blog_chat_media",
                        file_type: file.mimetype,
                        original_name: file.originalname
                    });
                } catch {
                    throw new ChitChatApiError(502, `failed to upload ${file.originalname}, please try again`);
                }
                uploaded.push(selectedFile);
            }));
        } catch (error) {
            await Promise.allSettled(uploaded.map((media) => {
                return v2.uploader.destroy(media.public_id, { resource_type: media.resource_type });
            }));
            throw error;
        }

        await userChatRepository.sendMessage({
            files: uploaded,
            files_total: filesTotal,
            message: props.message ?? "",
            receiver_id: props.receiver_id,
            sender_id: props.sender_id,
        });
    }
}

const userChatService = new UserChatService();

export default userChatService;