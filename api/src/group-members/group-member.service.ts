import { ChitChatApiError } from "../errors/error.service";
import { TGroupMember } from "./group-member.model";
import groupMemberRepository from "./group-member.repository";

class GroupMemberService {
    async isGroupOwner(props: Pick<TGroupMember["schema"]["filtered"], "id" | "user_id">) {
        return await groupMemberRepository.isGroupOwner(props);
    }

    async joinGroup(props: Pick<TGroupMember["schema"]["filtered"], "group_id" | "user_id">) {
        await groupMemberRepository.joinGroup(props);
    }

    async kickMember(props: Pick<TGroupMember["schema"]["filtered"], "id" | "group_id" | "user_id">) {
        await groupMemberRepository.deleteMember(props);
    }

    async leftGroup(props: Pick<TGroupMember["schema"]["filtered"], "id" | "group_id" | "user_id">) {
        const isGroupOwner = await groupMemberRepository.isGroupOwner(props);
        if (!isGroupOwner) throw new ChitChatApiError(403, "you are not allowed");
        
        await groupMemberRepository.deleteMember(props);
    }

    async showAllMembers(props: Omit<TGroupMember["schema"]["filtered"], "id" | "user_id">) {
        return await groupMemberRepository.showAllMembers(props);
    }
}

const groupMemberService = new GroupMemberService();

export default groupMemberService;