import { FieldValue } from "firebase-admin/firestore";
import firebaseCollections from "../database/firebase.collection";
import firebaseHelpers from "../database/firebase.helper";
import { ChitChatApiError } from "../errors/error.service";
import { TGroupChat } from "./group-chat.model";
import { TGroupMember } from "../group-members/group-member.model";

class GroupChatRepository {
    async changeChosenMessage(props: TGroupChat["schema"]["changeResult"]) {
        await firebaseCollections.group_chats
        .doc(props.id.trim())
        .update(firebaseHelpers.compact({ 
            message: props.message.trim(), 
            updated_at: new Date() 
        }));
    }

    async deleteMessagesPermanently(ids: string[]) {
        const trimmedIds = ids.map((id) => id.trim());
        if (trimmedIds.length === 0) return;

        for (const chunk of firebaseHelpers.chunks(trimmedIds, 30)) {
            await firebaseHelpers.bulkDelete({
                collection: firebaseCollections.group_chats,
                filters: [["__name__", "in", chunk]]
            });
        }
    }

    async deleteMessagesTemporary(ids: string[]) {
        const trimmedIds = ids.map((id) => id.trim());
        if (trimmedIds.length === 0) return;

        for (const chunk of firebaseHelpers.chunks(trimmedIds, 30)) {
            await firebaseHelpers.bulkUpdate({
                collection: firebaseCollections.group_chats,
                data: { 
                    files: [], 
                    files_total: 0, 
                    message: "This message has been deleted" 
                },
                filters: [["__name__", "in", chunk]]
            });
        }
    }

    async findAllMessages(group_id: string) {
        const groupChats = await firebaseCollections.group_chats
        .where("group_id", "==", group_id.trim())
        .get();

        return groupChats.docs.map((doc) => firebaseHelpers.toDoc<TGroupChat["schema"]["data"]>(doc));
    }

    async findChosenMessagesById(ids: string[]) {
        const results: TGroupChat["schema"]["data"][] = [];

        const messageIds = ids.map((id) => id.trim()).filter(Boolean);
        if (messageIds.length === 0) throw new ChitChatApiError(404, "group message not found");

        for (const chunk of firebaseHelpers.chunks(messageIds, 30)) {
            const groupChats = await firebaseCollections.group_chats
            .where("__name__", "in", chunk)
            .get();

            results.push(...groupChats.docs.map((doc) => {
                return firebaseHelpers.toDoc<TGroupChat["schema"]["data"]>(doc);
            }));
        }

        return results;
    }

    async findOneMessageById(id: string) {
        const groupChatSnap = await firebaseCollections.group_chats
        .doc(id.trim())
        .get();

        if (!groupChatSnap.exists) throw new ChitChatApiError(404, "group message not found");

        const groupChats = groupChatSnap.data();
        if (!groupChats) throw new ChitChatApiError(404, "failed to get group message");

        return groupChats as TGroupChat["schema"]["data"];
    }

    async findAllMembers(group_id: string) {
        const groupMembers = await firebaseCollections.group_members
        .where("group_id", "==", group_id.trim())
        .get();

        if (groupMembers.empty) throw new ChitChatApiError(404, "group members not found");

        return groupMembers.docs
        .map((doc) => firebaseHelpers.toDoc<TGroupMember["data"]>(doc))
        .map((doc) => ({ user_id: doc.user_id }));
    }

    async hideMessages(props: Pick<TGroupChat["schema"]["filtered"], "message_ids" | "sender_id">) {
        const ids = props.message_ids.map((message_id) => message_id.trim());
        if (ids.length === 0) return;

        for (const chunk of firebaseHelpers.chunks(ids, 30)) {
            await firebaseHelpers.bulkUpdate({
                collection: firebaseCollections.group_chats,
                data: { hidden_for: FieldValue.arrayUnion(props.sender_id) },
                filters: [["__name__", "in", chunk]]
            });
        }
    }

    async sendMessages(props: TGroupChat["schema"]["sendResult"]) {
        const groupProfileSnap = await firebaseCollections.group_profiles
        .doc(props.group_id.trim())
        .get();

        if (!groupProfileSnap.exists) throw new ChitChatApiError(404, "group not found");

        const groupProfile = groupProfileSnap.data();
        if (!groupProfile) throw new ChitChatApiError(404, "failed to get group");

        const userSnap = await firebaseCollections.users
        .doc(props.sender_id.trim())
        .get();

        if (!userSnap.exists) throw new ChitChatApiError(404, "user not found");

        const user = userSnap.data();
        if (!user) throw new ChitChatApiError(404, "failed to get user");

        const groupChatRef = firebaseHelpers.collectionRef(firebaseCollections.group_chats);
        await groupChatRef.set({
            id: groupChatRef.id.trim(),
            created_at: new Date(),
            files: props.files,
            files_total: props.files_total,
            group_id: groupProfile.id.trim(),
            hidden_for: [],
            group_name: groupProfile.group_name.trim(),
            sender_id: user.id.trim(),
            sender_name: user.name.trim(),
            message: props.message.trim(),
            updated_at: new Date()
        });
    }

    async showAllMessages(props: Omit<TGroupChat["schema"]["filtered"], "message_ids">) {
        const limit = props.limit;
        const page = props.page;
        const skip = (page - 1);

        const groupChats = await firebaseCollections.group_chats
        .where("group_id", "==", props.group_id.trim())
        .orderBy("created_at", "desc")
        .limit(limit)
        .offset(skip)
        .get();

        return groupChats.docs
        .map((doc) => firebaseHelpers.toDoc<TGroupChat["schema"]["data"]>(doc))
        .filter((doc) => !(doc.hidden_for ?? []).includes(props.sender_id.trim()))
        .map((doc) => {
            return { 
                id: doc.id, 
                created_at: doc.created_at, 
                files_total: doc.files_total, 
                sender_id: doc.sender_id, 
                sender_name: doc.sender_name, 
                message: doc.message, 
                updated_at: doc.updated_at 
            }
        });
    }

    async showUploadedFilesByMessageId(id: string) {
        const groupChatSnap = await firebaseCollections.group_chats
        .doc(id.trim())
        .get();

        if (!groupChatSnap.exists) throw new ChitChatApiError(404, "group message not found");

        const groupChats = groupChatSnap.data() as TGroupChat["schema"]["data"];
        if (!groupChats) throw new ChitChatApiError(404, "failed to get group message");

        return groupChats.files.map((file) => file);
    }
}

const groupChatRepository = new GroupChatRepository();

export default groupChatRepository;