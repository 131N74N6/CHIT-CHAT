import { Filter, Query } from "firebase-admin/firestore";
import { TUserData } from "../auths/auth.model.js";
import firebaseCollections from "../database/firebase.collection.js";
import firebaseHelpers from "../database/firebase.helper.js";
import { ChitChatApiError } from "../errors/error.service.js";
import { TUser } from "./user.model.js";
import { TUserChat } from "../user-chats/user-chat.model.js";
import { TGroupChat } from "../group-chats/group-chat.model.js";
import { TGroup } from "../groups/group.model.js";

class UserRepository {
    async changeUser(props: TUser["changeResult"]) {
        await Promise.all([
            firebaseHelpers.bulkUpdate({
                collection: firebaseCollections.group_chats,
                data: {
                    username: props.name.trim(),
                    username_lower: props.name.trim().toLowerCase(),
                    user_profile_picture: props.image?.trim()
                },
                filters: [["user_id", "==", props.id.trim()]]
            }),

            firebaseHelpers.bulkUpdate({
                collection: firebaseCollections.group_members,
                data: {
                    username: props.name.trim(),
                    username_lower: props.name.trim().toLowerCase(),
                    user_profile_picture: props.image?.trim()
                },
                filters: [["user_id", "==", props.id.trim()]]
            }),

            firebaseCollections.users
            .doc(props.id.trim())
            .update(firebaseHelpers.compact({
                address: props.address?.trim(),
                description: props.description?.trim(),
                gender: props.gender?.trim(),
                image: props.image?.trim(),
                image_filename: props.image_filename?.trim(),
                image_filetype: props.image_filetype?.trim(),
                image_public_id: props.image_public_id?.trim(),
                image_resource_type: props.image_resource_type?.trim(),
                name: props.name.trim(),
                name_lower: props.name.trim().toLowerCase(),
                updatedAt: new Date()
            }))
        ]);
    }

    async deleteUser(id: string) {
        await Promise.all([
            firebaseHelpers.bulkDelete({
                collection: firebaseCollections.accounts,
                filters: [["userId", "==", id.trim()]]
            }),

            firebaseHelpers.bulkDelete({
                collection: firebaseCollections.chatbots,
                filters: [["user_id", "==", id.trim()]]
            }),

            firebaseHelpers.bulkDelete({
                collection: firebaseCollections.group_chats,
                filters: [["sender_id", "==", id.trim()]]
            }),

            firebaseHelpers.bulkDelete({
                collection: firebaseCollections.user_chats,
                filters: [["receiver_id", "==", id.trim()]]
            }),

            firebaseHelpers.bulkDelete({
                collection: firebaseCollections.user_chats,
                filters: [["sender_id", "==", id.trim()]]
            }),

            firebaseHelpers.bulkDelete({
                collection: firebaseCollections.groups,
                filters: [["group_owner_id", "==", id.trim()]]
            }),

            firebaseHelpers.bulkDelete({
                collection: firebaseCollections.sessions,
                filters: [["userId", "==", id.trim()]]
            }),

            firebaseCollections.users.doc(id.trim()).delete()
        ]);
    }

    async deleteUserProfilePicture(id: string) {
        await Promise.all([
            firebaseHelpers.bulkUpdate({
                collection: firebaseCollections.group_chats,
                data: { user_profile_picture: "-" },
                filters: [["user_id", "==", id.trim()]]
            }),

            firebaseHelpers.bulkUpdate({
                collection: firebaseCollections.group_members,
                data: { user_profile_picture: "-" },
                filters: [["user_id", "==", id.trim()]]
            }),

            firebaseCollections.users
            .doc(id.trim())
            .update(firebaseHelpers.compact({
                image: "-",
                image_filename: "-",
                image_filetype: "-",
                image_public_id: "-",
                image_resource_type: "-",
                updatedAt: new Date()
            }))
        ]);
    }

    async deleteYourGroups(id: string) {
        const groups = await firebaseCollections.groups
        .where("group_owner_id", "==", id.trim())
        .get();

        await Promise.all(groups.docs.map((doc) => doc.ref.delete()));
    }

    async findUserById(id: string) {
        const userSnap = await firebaseCollections.users
        .doc(id.trim())
        .get();

        if (!userSnap.exists) throw new ChitChatApiError(404, "user not found");

        const user = userSnap.data();
        if (!user) throw new ChitChatApiError(404, "failed to get user");

        return user as TUserData;
    }

    async findYourGroups(id: string) {
        const groups = await firebaseCollections.groups
        .where("group_owner_id", "==", id.trim())
        .get();

        return groups.docs
        .map((doc) => firebaseHelpers.toDoc<TGroup["schema"]["data"]>(doc));
    }

    async findGroupChatMessagesFiles(id: string) {
        const groupChat = await firebaseCollections.user_chats
        .where("sender_id", "==", id.trim())
        .get();

        return groupChat.docs
        .map((doc) => firebaseHelpers.toDoc<TGroupChat["schema"]["data"]>(doc))
        .map((doc) => ({ files: doc.files ?? [] }));
    }

    async findUserMessagesFiles(id: string) {
        const userChat = await firebaseCollections.user_chats
        .where(Filter.or(
            Filter.where("receiver_id", "==", id.trim()),
            Filter.where("sender_id", "==", id.trim())
        ))
        .get();

        return userChat.docs
        .map((doc) => firebaseHelpers.toDoc<TUserChat["schema"]["data"]>(doc))
        .map((doc) => ({ files: doc.files ?? [] }));
    }

    async leftGroup(group_id: string) {
        const groups = await firebaseCollections.group_members
        .where("group_id", "==", group_id.trim())
        .get();

        await Promise.all(groups.docs.map((doc) => doc.ref.delete()));
    }

    async showAllUsers(props: TUser["filtered"]) {
        const limit = props.limit;
        const page = props.page;
        const skip = (page - 1) * limit;

        let query: Query = firebaseCollections.users
        .where("id", "not-in", [props.id.trim()]);

        if (props.name && props.name.trim() !== "") {
            query = query
            .where("name_lower", ">=", props.name.trim())
            .where("name_lower", "<=", props.name.trim() + "\uf8ff")
        }

        const users = await query
        .limit(limit)
        .offset(skip)
        .get();

        return users.docs
        .map((doc) => firebaseHelpers.toDoc<TUserData>(doc))
        .map((doc) => ({
            id: doc.id,
            image: doc.image,
            image_public_id: doc.image_public_id,
            name: doc.name
        }));
    }

    async showUserDetail(id: string) {
        const userSnap = await firebaseCollections.users
        .doc(id.trim())
        .get();

        if (!userSnap.exists) throw new ChitChatApiError(404, "user not found");

        const user = userSnap.data();
        if (!user) throw new ChitChatApiError(404, "failed to get user");

        const detail = user as TUserData;

        return {
            id: detail.id,
            address: detail.address,
            createdAt: user.createdAt ? user.createdAt.toDate() : new Date(),
            description: detail.description,
            gender: detail.gender, 
            image: detail.image,
            image_public_id: detail.image_public_id,
            name: detail.name
        }
    }
}

const userRepository = new UserRepository();

export default userRepository;