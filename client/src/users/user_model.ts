import type { FetchNextPageOptions, InfiniteData, InfiniteQueryObserverResult } from "@tanstack/react-query";
import type { GroupMembersMarks } from "../group-members/group-member_model";

export interface UserState {
    address: string;
    setAddress: (address: string) => void;

    currentUserId: string | undefined;
    setCurrentUserId: (currentUserId: string | undefined) => void;

    currentUserRoomIds: string[] | undefined;
    setCurrentUserRoomIds: (currentUserRoomIds: string[] | undefined) => void;

    description: string;
    setDescription: (description: string) => void;

    editMode: boolean;
    setEditMode: (editMode: boolean) => void;

    gender: string;
    setGender: (gender: string) => void;

    groupIds: string[];
    setGroupIds: (groupIds: string[]) => void;

    profilePicture: File | null;
    setProfilePicture: (profilePicture: File | null) => void;

    profilePictureUrl: string | null;
    setProfilePictureUrl: (profilePictureUrl: string | null) => void;

    oldProfilePicture: string | null;
    setOldProfilePicture: (oldProfilePicture: string | null) => void;

    resetUserState: () => void;

    roomCode: string;
    setRoomCode: (roomCode: string) => void;
    
    showUserProfilePopUp: boolean;
    setShowUserProfilePopUp: (showUserProfilePopUp: boolean) => void;

    username: string;
    setUserName: (username: string) => void;
}

export interface UserDetail {
    id: string;
    address: string;
    createdAt: Date;
    description: string;
    gender: string;
    image: string | null | undefined;
    image_public_id: string;
    name: string;
}

export interface Users {
    id: string;
    image: string;
    image_public_id: string;
    name: string;
}

export interface UserList {
    users: Users[];
    fetchNextUser: (options?: FetchNextPageOptions | undefined) => Promise<InfiniteQueryObserverResult<InfiniteData<Users[], unknown>, Error>>;
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    isProcessing: boolean;
    place: GroupMembersMarks | UsersMarks;
}

export interface UserData {
    isProcessing: boolean;
    isOwnData: boolean;
    place: GroupMembersMarks | UsersMarks;
    user: Users;
}

export interface UsersMarks {
    isGroupOwner?: never;
    kickMemberMt?: never;
    name: "user-list-home";
}

export interface IUserProfilePopUp {
    id: string;
    address: string;
    description: string;
    error: Error | null;
    gender: string;
    isLoading: boolean;
    image: string | null | undefined;
    image_public_id: string
    name: string;
}