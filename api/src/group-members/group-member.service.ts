import { ChitChatApiError } from "../errors/error.service.js";
import { TGroupMember } from "./group-member.model.js";
import groupMemberRepository from "./group-member.repository.js";

class GroupMemberService {
    async isGroupOwner(props: Pick<TGroupMember["schema"]["filtered"], "group_id" | "user_id">) {
        return await groupMemberRepository.isGroupOwner(props);
    }

    async joinGroup(props: Pick<TGroupMember["schema"]["filtered"], "group_id" | "user_id">) {
        await groupMemberRepository.joinGroup(props);
    }

    async kickMember(props: Pick<TGroupMember["schema"]["filtered"], "id" | "group_id">) {
        await groupMemberRepository.kickMember(props);
    }

    async leftGroup(props: Pick<TGroupMember["schema"]["filtered"], "group_id" | "user_id">) {
        const isGroupOwner = await groupMemberRepository.isGroupOwner(props);
        if (isGroupOwner === false) throw new ChitChatApiError(403, "you are not allowed");
        
        await groupMemberRepository.leftGroup(props);
    }

    async showAllMembers(props: Omit<TGroupMember["schema"]["filtered"], "id" | "user_id">) {
        return await groupMemberRepository.showAllMembers(props);
    }
}

const groupMemberService = new GroupMemberService();

export default groupMemberService;