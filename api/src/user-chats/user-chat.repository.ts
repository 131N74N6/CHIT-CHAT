import firebaseHelper from "../database/firebase.helper.js";
import { FieldValue } from "firebase-admin/firestore";
import { ChitChatApiError } from "../errors/error.service.js";
import { TUserChat } from "./user-chat.model.js";
import firebaseCollections from "../database/firebase.collection.js";

class UserChatRepository {
    async changeMessage(props: TUserChat["schema"]["changeResult"]) {
        await firebaseCollections.user_chats
        .doc(props.id)
        .update(firebaseHelper.compact({
            message: props.message.trim(), 
            updated_at: new Date()
        }));
    }

    async deleteAllMessagesPermanently(message_ids: string[]) {
        const ids = message_ids.map((message_id) => message_id.trim()).filter(Boolean);
        if (ids.length === 0) return;

        for (const chunk of firebaseHelper.chunks(ids, 30)) {
            await firebaseHelper.bulkDelete({
                collection: firebaseCollections.user_chats,
                filters: [["__name__", "in", chunk]]
            });
        }
    }

    async deleteAllMessagesTemporary(message_ids: string[]) {
        const ids = message_ids.map((message_id) => message_id.trim()).filter(Boolean);
        if (ids.length === 0) return;

        for (const chunk of firebaseHelper.chunks(ids, 30)) {
            await firebaseHelper.bulkUpdate({
                collection: firebaseCollections.user_chats,
                data: {
                    media: [],
                    message: "This message has been deleted"
                },
                filters: [["__name__", "in", chunk]]
            });
        }
    }

    async findAllMessages(props: Pick<TUserChat["schema"]["filtered"], "receiver_id" | "sender_id">) {
        const chatSnaps = await firebaseCollections.user_chats
        .where("receiver_id", "in", [props.receiver_id, props.sender_id])
        .where("sender_id", "in", [props.receiver_id, props.sender_id])
        .get();

        return chatSnaps.docs
        .map((chat) => firebaseHelper.toDoc<TUserChat["schema"]["data"]>(chat))
        .filter((chat) => !(chat.hidden_for ?? []).includes(props.sender_id));
    }

    async findAllMessagesByIds(message_ids: string[]) {
        const results: TUserChat["schema"]["data"][] = [];
        const ids = message_ids.map(id => id.trim()).filter(Boolean);
        if (ids.length === 0) return [];

        for (const chunk of firebaseHelper.chunks(ids, 30)) {
            const snaps = await firebaseCollections.user_chats.where("__name__", "in", chunk).get();
            results.push(...snaps.docs.map((message) => {
                return firebaseHelper.toDoc<TUserChat["schema"]["data"]>(message);
            }));
        }

        return results;
    }

    async findOneMessage(id: string) {
        const messageSnap = await firebaseCollections.user_chats.doc(id.trim()).get();
        if (!messageSnap.exists) throw new ChitChatApiError(404, "message not found");

        const message = messageSnap.data();
        if (!message) throw new ChitChatApiError(400, "invalid message data");

        return message as TUserChat["schema"]["data"];
    }

    async getAllMessages(props: Omit<TUserChat["schema"]["filtered"], "message_ids">) {
        const limit = props.limit;
        const page = props.page;
        const skip = (page - 1) * limit;

        const chats = await firebaseCollections.user_chats
        .where("receiver_id", "in", [props.receiver_id.trim(), props.sender_id.trim()])
        .where("sender_id", "in", [props.receiver_id.trim(), props.sender_id.trim()])
        .orderBy("created_at", "desc")
        .limit(limit)
        .offset(skip)
        .get();

        return chats.docs
        .map((chat) => firebaseHelper.toDoc<TUserChat["schema"]["data"]>(chat))
        .filter((chat) => !(chat.hidden_for ?? []).includes(props.sender_id.trim()))
        .map((doc) => {
            return {
                id: doc.id,
                created_at: doc.created_at,
                files_total: doc.files_total,
                message: doc.message,
                receiver_id: doc.receiver_id,
                sender_id: doc.sender_id,
                updated_at: doc.updated_at
            }
        });
    }

    async getChosenMessageFiles(message_id: string) {
        const messageSnap = await firebaseCollections.user_chats.doc(message_id).get();
        if (!messageSnap.exists) throw new ChitChatApiError(404, "message not found");

        const message = messageSnap.data();
        if (!message) throw new ChitChatApiError(400, "invalid message data");

        return message.media ?? [];
    }

    async hideAllMessage(user_id: string, message_ids: string[]) {
        const ids = message_ids.map((message_id) => message_id.trim()).filter(Boolean);
        if (ids.length === 0) return;

        for (const chunk of firebaseHelper.chunks(ids, 30)) {
            await firebaseHelper.bulkUpdate({
                collection: firebaseCollections.user_chats,
                data: { hidden_for: FieldValue.arrayUnion(user_id) },
                filters: [["__name__", "in", chunk]]
            });
        }
    }
    
    async sendMessage(props: TUserChat["schema"]["addResult"]) {
        const userChatRef = firebaseHelper.collectionRef(firebaseCollections.user_chats);
        await userChatRef.set(firebaseHelper.compact({
            id: userChatRef.id,
            created_at: new Date(),
            hidden_for: [],
            files: props.files || [],
            files_total: props.files ? props.files.length : 0,
            message: props.message?.trim() || "",
            receiver_id: props.receiver_id.trim(),
            sender_id: props.sender_id.trim(),
            updated_at: new Date()
        }));
    }
}

const userChatRepository = new UserChatRepository();

export default userChatRepository;