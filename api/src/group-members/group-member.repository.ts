import firebaseCollections from "../database/firebase.collection.js";
import firebaseHelpers from "../database/firebase.helper.js";
import { ChitChatApiError } from "../errors/error.service.js";
import { TGroupMember } from "./group-member.model.js";
import { TUserData } from "../auths/auth.model.js";
import { TGroup } from "../groups/group.model.js";
import { Filter, Query } from "firebase-admin/firestore";

class GroupMemberRepository {
    async isGroupOwner(props: Pick<TGroupMember["schema"]["filtered"], "group_id" | "user_id">) {
        const groupSnap = await firebaseCollections.groups
        .doc(props.group_id.trim())
        .get();

        if (!groupSnap.exists) throw new ChitChatApiError(404, "group not found");

        const group = groupSnap.data() as TGroup["schema"]["data"];
        if (!group) throw new ChitChatApiError(404, "failed to get group");

        return group.group_owner_id === props.user_id.trim();
    }

    async joinGroup(props: Pick<TGroupMember["schema"]["filtered"], "group_id" | "user_id">) {
        const userSnap = await firebaseCollections.users
        .doc(props.user_id.trim())
        .get();

        if (!userSnap.exists) throw new ChitChatApiError(404, "user not found");

        const user = userSnap.data();
        if (!user) throw new ChitChatApiError(404, "failed to get user");

        const groupSnap = await firebaseCollections.groups
        .doc(props.group_id.trim())
        .get();

        if (!groupSnap.exists) throw new ChitChatApiError(404, "group not found");

        const group = groupSnap.data();
        if (!group) throw new ChitChatApiError(404, "failed to get group");

        const existingMember = await firebaseCollections.group_members
        .where(Filter.and(
            Filter.where("group_id", "==", props.group_id.trim()),
            Filter.where("user_id", "==", props.user_id.trim())
        ))
        .limit(1)
        .get();

        if (!existingMember.empty) {
            throw new ChitChatApiError(409, "you are already a member of this group");
        }

        const groupMemberRef = firebaseHelpers.collectionRef(firebaseCollections.group_members);
        await groupMemberRef.set(firebaseHelpers.compact({
            id: groupMemberRef.id,
            created_at: new Date(),
            group_id: (group as TGroup["schema"]["data"]).id.trim(),
            group_name: (group as TGroup["schema"]["data"]).group_name.trim(),
            group_profile_picture: (group as TGroup["schema"]["data"]).group_profile_picture?.url.trim(),
            username: (user as TUserData).name.trim(),
            username_lower: (user as TUserData).name.trim().toLowerCase(),
            user_id: (user as TUserData).id.trim(),
            user_profile_picture: (user as TUserData).image?.trim() 
        }));
    }

    async kickMember(props: Pick<TGroupMember["schema"]["filtered"], "id" | "group_id">) {
        const members = await firebaseCollections.group_members
        .where(Filter.and(
            Filter.where("id", "==", props.id.trim()),
            Filter.where("group_id", "==", props.group_id.trim())
        ))
        .get();

        if (members.empty) throw new ChitChatApiError(404, "member not found");

        await Promise.all(members.docs.map((doc) => doc.ref.delete()));
    }

    async leftGroup(props: Pick<TGroupMember["schema"]["filtered"], "group_id" | "user_id">) {
        const members = await firebaseCollections.group_members
        .where(Filter.and(
            Filter.where("group_id", "==", props.group_id.trim()),
            Filter.where("user_id", "==", props.user_id.trim())
        ))
        .get();

        if (members.empty) throw new ChitChatApiError(404, "you are not a member of this group");

        await Promise.all(members.docs.map((doc) => doc.ref.delete()));
    }

    async showAllMembers(props: Omit<TGroupMember["schema"]["filtered"], "id" | "user_id">) {
        const limit = props.limit;
        const page = props.page;
        const skip = (page - 1) * limit;

        let query: Query = firebaseCollections.group_members
        .where("group_id", "==", props.group_id.trim());

        if (props.username && props.username.trim() !== "") {
            query = query
            .where("username_lower", ">=", props.username.trim().toLowerCase())
            .where("username_lower", "<=", props.username.trim().toLowerCase() + "\uf8ff");
        } 

        const groupMember = await query
        .offset(skip)
        .limit(limit)
        .get();

        return groupMember.docs
        .map((doc) => firebaseHelpers.toDoc<TGroupMember["schema"]["data"]>(doc))
        .map((doc) => ({
            id: doc.id,
            username: doc.username,
            user_id: doc.user_id,
            user_profile_picture: doc.user_profile_picture
        }));
    }
}

const groupMemberRepository = new GroupMemberRepository();

export default groupMemberRepository;