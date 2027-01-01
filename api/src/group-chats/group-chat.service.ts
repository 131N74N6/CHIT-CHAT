import { TGroupChat } from "./group-chat.model.js";
import groupChatRepository from "./group-chat.repository.js";
import { ChitChatApiError } from "../errors/error.service.js";
import { v2 } from "cloudinary";
import uploadToCloudinary from "../cloudinary/cloudinary.service.js";
import { CloudinaryUploadResult } from "../cloudinary/cloudinary.model.js";

class GroupChatService {
    async changeChosenMessage(props: TGroupChat["schema"]["changeResult"]) {
        const message = await groupChatRepository.findOneMessageById(props.id);
        if (!message) throw new ChitChatApiError(404, "message not found");

        if (message.sender_id !== props.sender_id) {
            throw new ChitChatApiError(403, "you are not allowed to change this message");
        }

        await groupChatRepository.changeChosenMessage(props);
    }

    async clearAllMessages(props: Pick<TGroupChat["schema"]["filtered"], "group_id" | "sender_id">) {
        const memberIds = await this.requireMembership(props.group_id, props.sender_id);
        const chats = await groupChatRepository.findAllMessages(props.group_id);

        if (chats.length === 0) return;

        await this.executeClearProccess({
            chats: chats,
            memberIds: memberIds,
            senderId: props.sender_id
        });
    }

    async clearChosenMessages(props: Pick<TGroupChat["schema"]["filtered"], "group_id" | "message_ids" | "sender_id">) {
        const memberIds = await this.requireMembership(props.group_id, props.sender_id);
        const chats = await groupChatRepository.findChosenMessagesById(props.message_ids);

        const valid = chats.filter((chat) => chat.group_id === props.group_id.trim());
        if (valid.length === 0) throw new ChitChatApiError(404, "group messages not found");

        await this.executeClearProccess({
            chats: chats,
            memberIds: memberIds,
            senderId: props.sender_id
        });
    }

    async deleteAllMessages(props: Pick<TGroupChat["schema"]["filtered"], "group_id" | "sender_id">) {
        const memberIds = await this.requireMembership(props.group_id, props.sender_id);
        const chats = await groupChatRepository.findAllMessages(props.group_id);

        await this.executeDeleteProccess({
            chats: chats,
            memberIds: memberIds,
            senderId: props.sender_id
        });
    }

    async deleteChosenMessages(props: Pick<TGroupChat["schema"]["filtered"], "group_id" | "message_ids" | "sender_id">) {
        const memberIds = await this.requireMembership(props.group_id, props.sender_id);
        const chats = await groupChatRepository.findChosenMessagesById(props.message_ids);

        const valid = chats.filter((chat) => chat.group_id === props.group_id.trim());
        if (valid.length === 0) throw new ChitChatApiError(404, "group messages not found");

        await this.executeClearProccess({
            chats: chats,
            memberIds: memberIds,
            senderId: props.sender_id
        });
    }

    private async executeClearProccess(props: TGroupChat["ExecuteDeleteProccess"]) {
        const total = props.memberIds.size;

        await this.executeDeletion({
            chatsToDeletePermanently: props.chats.filter((chat) => {
                return this.hiddenCount({ 
                    chat: chat, 
                    memberIds: props.memberIds, 
                    senderId: props.senderId 
                }) >= total;
            }),

            chatsToDeleteTemporarily: [],

            chatsToHide: props.chats.filter((chat) => {
                return this.hiddenCount({ 
                    chat: chat, 
                    memberIds: props.memberIds, 
                    senderId: props.senderId 
                }) < total
            }),

            senderId: props.senderId
        });
    }

    private async executeDeleteProccess(props: TGroupChat["ExecuteDeleteProccess"]) {
        const total = props.memberIds.size;
        const stillVisible = (chat: TGroupChat["schema"]["data"]) => {
            return this.hiddenCount({ 
                chat: chat, 
                memberIds: props.memberIds, 
                senderId: props.senderId 
            }) < total
        };

        const isOwn = (chat: TGroupChat["schema"]["data"]) => {
            return chat.sender_id === props.senderId
        };

        const isDeleted = (chat: TGroupChat["schema"]["data"]) => {
            return chat.message === "This message has been deleted"
        };

        await this.executeDeletion({
            chatsToDeletePermanently: props.chats.filter((chat) => !stillVisible(chat)),

            chatsToDeleteTemporarily: props.chats.filter((chat) => {
                return stillVisible(chat) && isOwn(chat) && !isDeleted(chat)
            }),

            chatsToHide: props.chats.filter((chat) => {
                return stillVisible(chat) && (!isOwn(chat) || isDeleted(chat))
            }),

            senderId: props.senderId
        });
    }
    
    private async executeDeletion(props: TGroupChat["ExecuteDeleteGroupMessage"]) {
        const operations: Promise<unknown>[] = [];

        this.executeMediaDeletion({
            deleteFn: (ids) => groupChatRepository.deleteMessagesPermanently(ids),
            chats: props.chatsToDeletePermanently,
            operations: operations
        });

        this.executeMediaDeletion({
            deleteFn: (ids) => groupChatRepository.deleteMessagesTemporary(ids),
            chats: props.chatsToDeleteTemporarily,
            operations: operations
        });

        if (props.chatsToHide.length > 0) {
            const ids = props.chatsToHide.map((message) => message.id);
            
            operations.push(groupChatRepository.hideMessages({ 
                message_ids: ids, sender_id: props.senderId  
            }));
        }

        if (operations.length > 0) await Promise.all(operations);
    }
    
    private executeMediaDeletion(props: TGroupChat["ExecuteDeleteGroupMedia"]) {
        if (props.chats.length === 0) return;

        const ids = props.chats.map((chat) => chat.id);
        const groupMessagesFiles = props.chats.flatMap((chat) => chat.files ?? []);

        for (const groupMessagesFile of groupMessagesFiles) {
            props.operations.push(
                v2.uploader
                .destroy(groupMessagesFile.public_id, { 
                    resource_type: groupMessagesFile.resource_type 
                })
                .catch(() => {
                    const filename = groupMessagesFile.file_name;
                    throw new ChitChatApiError(502, `failed to delete media ${filename} from storage`);
                })
            );
        }

        props.operations.push(props.deleteFn(ids));
    }

    private hiddenCount(props: TGroupChat["hiddenCount"]): number {
        const hidden = new Set((props.chat.hidden_for ?? []).filter((id) => props.memberIds.has(id))); 
        hidden.add(props.senderId); 
        return hidden.size;
    }

    private async requireMembership(group_id: string, user_id: string): Promise<Set<string>> {
        const members = await groupChatRepository.findAllMembers(group_id);
        const memberIds = new Set(members.map((member) => member.user_id));

        if (!memberIds.has(user_id)) {
            throw new ChitChatApiError(403, "you are not a member of this group");
        }
        return memberIds;
    }

    async sendMessage(props: TGroupChat["schema"]["sendRaw"]) {
        const files = props.files ?? [];
        const uploaded: CloudinaryUploadResult[] = [];
        
        try {
            await Promise.all(files.map(async (file) => {
                let selectedFile: CloudinaryUploadResult;

                try {
                    selectedFile = await uploadToCloudinary({
                        file_buffer: file.buffer,
                        folder_name: "chit_chat_group_chat_media",
                        file_type: file.mimetype,
                        original_name: file.originalname,
                    });
                } catch (error) {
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

        await groupChatRepository.sendMessages({
            files: uploaded,
            group_id: props.group_id,
            sender_id: props.sender_id,
            message: props.message
        });
    }

    async showAllMessages(props: Omit<TGroupChat["schema"]["filtered"], "message_ids">) {
        return await groupChatRepository.showAllMessages(props);
    }

    async showUploadedFilesByMessageId(id: string, user_id: string) {
        const message = await groupChatRepository.findOneMessageById(id);
        await this.requireMembership(message.group_id, user_id.trim());

        if ((message.hidden_for ?? []).includes(user_id)) {
            throw new ChitChatApiError(404, "group message not found");
        }

        const files = message.files ?? [];
        if (files.length === 0) throw new ChitChatApiError(404, "group message not found");

        return files;
    }
}

const groupChatService = new GroupChatService();

export default groupChatService;