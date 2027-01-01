import { TGroup } from "./group.model.js";
import { ChitChatApiError } from "../errors/error.service.js";
import groupRepository from "./group.repository.js";
import uploadToCloudinary from "../cloudinary/cloudinary.service.js";
import { v2 } from "cloudinary";

class GroupService {
    async changeGroup(props: TGroup["schema"]["changeRaw"]) {
        const group = await groupRepository.findOneGroup(props.id);

        if (group.group_owner_id !== props.group_owner_id.trim()) {
            throw new ChitChatApiError(403, "you are not allowed to change this group");
        }

        const uploaded = await this.uploadProfilePicture(props.group_profile_picture);
        
        const newGroupDescription = props.group_description && 
        props.group_description.trim() ? props.group_description.trim() : group.group_description;

        try {
            await groupRepository.changeGroup({
                id: props.id,
                group_description: newGroupDescription,
                group_name: props.group_name,
                group_owner_id: props.group_owner_id,
                group_profile_picture: {
                    file_name: uploaded ? uploaded.file_name : "-",
                    file_type: uploaded ? uploaded.file_type : "-",
                    public_id: uploaded ? uploaded.public_id : "-",
                    resource_type: uploaded ? uploaded.resource_type : "-",
                    url: uploaded ? uploaded.url : "-"
                }
            });
        } catch (error) {
            if (uploaded) {
                await v2.uploader.destroy(uploaded.public_id, { 
                    resource_type: uploaded.resource_type 
                })
                .catch(() => undefined);
            }
            throw error;
        }
 
        await groupRepository.changeGroup({
            id: props.id,
            group_description: newGroupDescription,
            group_name: props.group_name,
            group_owner_id: props.group_owner_id,
            group_profile_picture: uploaded
        });
    }

    async createGroup(props: TGroup["schema"]["addRaw"]) {
        const uploaded = await this.uploadProfilePicture(props.group_profile_picture);
        const newGroupDescription = props.group_description && 
        props.group_description.trim() !== "" ? props.group_description.trim() : "-";

        try {
            await groupRepository.createGroup({
                group_name: props.group_name,
                group_owner_id: props.group_owner_id,
                group_description: newGroupDescription,
                group_profile_picture: {
                    file_name: uploaded ? uploaded.file_name : "-",
                    file_type: uploaded ? uploaded.file_type : "-",
                    public_id: uploaded ? uploaded.public_id : "-",
                    resource_type: uploaded ? uploaded.resource_type : "-",
                    url: uploaded ? uploaded.url : "-"
                }
            });
        } catch (error) {
            if (uploaded) {
                await v2.uploader.destroy(uploaded.public_id, { 
                    resource_type: uploaded.resource_type 
                })
                .catch(() => undefined);
            }
            throw error;
        }
    }

    async deleteGroup(props: Pick<TGroup["schema"]["filtered"], "id" | "group_owner_id">) {
        const operations: Promise<unknown>[] = [];
        const group = await groupRepository.findOneGroup(props.id);

        const groupMessages = await groupRepository.findAllMessages(props.id);
        const groupMessagesFiles = groupMessages.flatMap(message => message.files ?? []);

        if (group.group_owner_id.toString() !== props.group_owner_id.trim()) {
            throw new ChitChatApiError(403, "you are not allowed to delete this group");
        }

        if (group.group_profile_picture && group.group_profile_picture.public_id !== "-") {
            operations.push(v2.uploader.destroy(group.group_profile_picture.public_id, {
                resource_type: group.group_profile_picture.resource_type
            }));
        }

        for (const groupMessagesFile of groupMessagesFiles) {
            operations.push(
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

        if (operations.length > 0) await Promise.all(operations);

        await groupRepository.deleteGroup(props.id);
    }

    async deleteGroupProfilePicture(props: Pick<TGroup["schema"]["filtered"], "id" | "group_owner_id">) {
        const group = await groupRepository.findOneGroup(props.id);

        if (group.group_owner_id.toString() !== props.group_owner_id.trim()) {
            throw new ChitChatApiError(403, "you are not allowed to delete this group");
        }

        if (group.group_profile_picture && group.group_profile_picture.public_id !== "-") {
            await v2.uploader.destroy(group.group_profile_picture.public_id, {
                resource_type: group.group_profile_picture.resource_type
            });
        }

        await groupRepository.deleteGroupProfilePicture(props.id);
    }

    async showAllJoinedGroups(props: Omit<TGroup["schema"]["filtered"], "id" | "group_owner_id">) {
        return await groupRepository.showAllJoinedGroups(props);
    }

    async showGroupDetail(id: string) {
        return await groupRepository.showGroupDetail(id);
    }

    private async uploadProfilePicture(file?: Express.Multer.File) {
        if (!file) return undefined;

        try {
            return await uploadToCloudinary({
                file_buffer: file.buffer,
                file_type: file.mimetype,
                folder_name: "chit_chat_groups",
                original_name: file.originalname
            });
        } catch {
            throw new ChitChatApiError(502, `failed to upload ${file.originalname}, please try again`);
        }
    }
}

const groupService = new GroupService();

export default groupService;