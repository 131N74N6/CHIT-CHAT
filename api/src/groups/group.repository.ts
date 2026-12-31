import { Filter } from "firebase-admin/firestore";
import { TUserData } from "../auths/auth.model.js";
import firebaseCollections from "../database/firebase.collection.js";
import firebaseHelpers from "../database/firebase.helper.js";
import { ChitChatApiError } from "../errors/error.service.js";
import { TGroupChat } from "../group-chats/group-chat.model.js";
import { TGroupMember } from "../group-members/group-member.model.js";
import { TGroup } from "./group.model.js";

class GroupRepository {
    async changeGroup(props: TGroup["schema"]["changeResult"]) {
        const groups = await firebaseCollections.groups
        .where(Filter.and(
            Filter.where("group_owner_id", "==", props.group_owner_id.trim()),
            Filter.where("id", "==", props.id.trim())
        ))
        .get();

        await groups.docs[0].ref.update(firebaseHelpers.compact({ 
            group_description: props.group_description?.trim(),
            group_name: props.group_name.trim(),
            group_profile_picture: props.group_profile_picture,
            updated_at: new Date()
        }));
    }

    async createGroup(props: TGroup["schema"]["addResult"]) {
        const groupRef = firebaseHelpers.collectionRef(firebaseCollections.groups);
        const groupMemberRef = firebaseHelpers.collectionRef(firebaseCollections.group_members);

        const userSnap = await firebaseCollections.users
        .doc(props.group_owner_id.trim())
        .get();

        if (!userSnap.exists) throw new ChitChatApiError(404, "user not found");

        const user = userSnap.data();
        if (!user) throw new ChitChatApiError(404, "failed to get user");

        await Promise.all([
            groupRef.set(firebaseHelpers.compact({
                id: groupRef.id,
                created_at: new Date(),
                group_description: props.group_description.trim(),
                group_name: props.group_name.trim(),
                group_profile_picture: props.group_profile_picture,
                group_owner_id: (user as TUserData).id.trim(),
                group_owner_name: (user as TUserData).name.trim(),
                updated_at: new Date(),
            })),
            groupMemberRef.set(firebaseHelpers.compact({
                id: groupMemberRef.id,
                created_at: new Date(),
                group_id: groupRef.id,
                group_name: props.group_name.trim(),
                group_profile_picture: props.group_profile_picture ? props.group_profile_picture.url : "-",
                username: (user as TUserData).name.trim(),
                username_lower: (user as TUserData).name.trim().toLowerCase(),
                user_id: (user as TUserData).id.trim(),
                user_profile_picture: (user as TUserData).image
            }))
        ]);
    }

    async deleteGroup(id: string) {
        await Promise.all([
            firebaseHelpers.bulkDelete({
                collection: firebaseCollections.group_chats,
                filters: [["group_id", "==", id.trim()]]
            }),
            firebaseHelpers.bulkDelete({ 
                collection: firebaseCollections.group_members,
                filters: [["group_id", "==", id.trim()]]
            }),
            firebaseCollections.groups.doc(id.trim()).delete()
        ]);
    }

    async deleteGroupProfilePicture(id: string) {
        await firebaseCollections.groups
        .doc(id.trim())
        .update({
            group_profile_picture: {
                file_name: "-", 
                file_type: "-", 
                public_id: "-", 
                resource_type: "-",
                url: "-"
            }
        });
    }

    async findAllMessages(id: string) {
        const groupChat = await firebaseCollections.group_chats
        .where("group_id", "==", id.trim())
        .get();

        return groupChat.docs.map((doc) => firebaseHelpers.toDoc<TGroupChat["schema"]["data"]>(doc));
    }

    async findOneGroup(id: string) {
        const groupSnaps = await firebaseCollections.groups
        .doc(id.trim())
        .get();

        if (!groupSnaps.exists) throw new ChitChatApiError(404, "group not found");

        const group = groupSnaps.data();
        if (!group) throw new ChitChatApiError(404, "failed to get group");

        return group as TGroup["schema"]["data"];
    }

    async showAllJoinedGroups(props: Omit<TGroup["schema"]["filtered"], "id" | "group_owner_id">) {
        const limit = props.limit;
        const page = props.page;
        const skip = (page - 1) * limit;

        const groupSnaps = await firebaseCollections.group_members
        .where("user_id", "==", props.user_id.trim())
        .limit(limit)
        .offset(skip)
        .get();
        
        return groupSnaps.docs
        .map((doc) => firebaseHelpers.toDoc<TGroupMember["schema"]["data"]>(doc))
        .map((doc) => {
            return {
                id: doc.group_id,
                group_name: doc.group_name,
                group_profile_picture: doc.group_profile_picture
            }
        });
    }

    async showGroupDetail(id: string) {
        const groupSnaps = await firebaseCollections.group_members
        .doc(id.trim())
        .get();

        if (!groupSnaps.exists) throw new ChitChatApiError(404, "group not found");

        const group = groupSnaps.data();
        if (!group) throw new ChitChatApiError(404, "failed to get group");

        const detail = group as TGroup["schema"]["data"];

        return {
            id: detail.id,
            created_at: detail.created_at,
            group_description: detail.group_description,
            group_name: detail.group_name,
            group_profile_picture: detail.group_profile_picture ? detail.group_profile_picture.url : "-"
        }
    }
}

const groupRepository = new GroupRepository();

export default groupRepository;