import { ChitChatApiError } from "../errors/error.service.js";
import userRepository from "./user.repository.js";
import { v2 } from "cloudinary";
import { TUser } from "./user.model.js";
import uploadToCloudinary from "../cloudinary/cloudinary.service.js";

class UserService {
    async changeUser(props: TUser["changeRaw"]) {
        const user = await userRepository.findUserById(props.id);

        if (user.id !== props.id.trim()) {
            throw new ChitChatApiError(403, "you are not allowed to change");
        }

        const uploaded = await this.uploadProfilePicture(props.image);

        const newAddress = (props.address && props.address.trim() !== "") ? 
        props.address.trim() : user.address;

        const newDescription = (props.description && props.description.trim() !== "") ? 
        props.description.trim() : user.description;

        const newGender = (props.gender && props.gender.trim() !== "") ? 
        props.gender.trim() : user.gender;

        try {
            await userRepository.changeUser({
                id: props.id,
                address: newAddress!,
                gender: newGender!,
                description: newDescription!,
                image: uploaded ? uploaded.url : "-",
                image_filename: uploaded ? uploaded.file_name : "-",
                image_filetype: uploaded ? uploaded.file_type : "-",
                image_public_id: uploaded ? uploaded.public_id : "-",
                image_resource_type: uploaded ? uploaded.resource_type : "-",
                name: props.name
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

    async deleteUser(id: string) {
        const operations: Promise<unknown>[] = [];
        const user = await userRepository.findUserById(id);
        const userMessages = await userRepository.findUserMessagesFiles(id);
        const groupMessages = await userRepository.findGroupChatMessagesFiles(id);
        const yourGroupProfiles = await userRepository.findYourGroups(id);

        const groupChatFiles = groupMessages.flatMap(message => message.files ?? []);
        const userMessageFiles = userMessages.flatMap(message => message.files ?? []);

        if (user.id !== id.trim()) throw new ChitChatApiError(403, "you are not allowed to delete");

        if (user.image && user.image !== "-") {
            operations.push(v2.uploader.destroy(user.image_public_id, { 
                resource_type: user.image_resource_type 
            }));
        }

        for (const groupChatFile of groupChatFiles) {
            operations.push(
                v2.uploader
                .destroy(groupChatFile.public_id, {
                    resource_type: groupChatFile.resource_type
                })
                .catch(() => {
                    const filename = groupChatFile.file_name;
                    throw new ChitChatApiError(502, `failed to delete media ${filename} from storage`);
                })
            );
        }

        for (const userMessageFile of userMessageFiles) {
            operations.push(
                v2.uploader
                .destroy(userMessageFile.public_id, {
                    resource_type: userMessageFile.resource_type
                })
                .catch(() => {
                    const filename = userMessageFile.file_name;
                    throw new ChitChatApiError(502, `failed to delete media ${filename} from storage`);
                })
            );
        }

        if (operations.length > 0) await Promise.all(operations);
        
        // if (yourGroupProfiles && yourGroupProfiles.length > 0) {
        //     for (const yourGroupProfile of yourGroupProfiles) {
        //         if (yourGroupProfile.id === id.trim()) {
        //             await userRepository.deleteYourGroups(userId);
        //             groupProfileWebSocket.broadcast("group-profile:deleted");
        //         } else {
        //             await userRepository.leftGroup(groupId);
        //         }
        //     }
        // }
        
        await userRepository.deleteUser(id);
    }

    async deleteUserProfilePicture(id: string) {
        const user = await userRepository.findUserById(id);
        if (user.id !== id.trim()) throw new ChitChatApiError(403, "you are not allowed to delete");

        if (user.image && user.image !== "-") {
            await v2.uploader.destroy(user.image_public_id, { 
                resource_type: user.image_resource_type 
            });
        }

        await userRepository.deleteUserProfilePicture(id);
    }

    async showAllUsers(props: TUser["filtered"]) {
        return await userRepository.showAllUsers(props);
    }

    async showUserDetail(id: string) {
        return await userRepository.showUserDetail(id);
    }
    
    private async uploadProfilePicture(file?: Express.Multer.File) {
        if (!file) return undefined;

        try {
            return await uploadToCloudinary({
                file_buffer: file.buffer,
                file_type: file.mimetype,
                folder_name: "group_profile",
                original_name: file.originalname
            });
        } catch {
            throw new ChitChatApiError(502, `failed to upload ${file.originalname}, please try again`);
        }
    }
}

const userService = new UserService();

export default userService;