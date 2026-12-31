import type { FetchNextPageOptions, InfiniteData, InfiniteQueryObserverResult, UseMutationResult } from "@tanstack/react-query";

export interface IGroupProfileState {
    editMode: boolean;
    setEditMode: (editMode: boolean) => void;

    groupDescription: string;
    setGroupDescription: (groupDescription: string) => void;

    groupName: string;
    setGroupName: (groupName: string) => void;

    oldGroupProfilePicture: string;
    setOldGroupProfilePicture: (oldGroupProfilePicture: string) => void
    
    resetGroupProfileState: () => void;
    
    selectedProfileGroup: File | null;
    setSelectedProfileGroup: (selectedProfileGroup: File | null) => void;

    selectedProfileGroupUrl: string | null;
    setSelectedProfileGroupUrl: (selectedProfileGroupUrl: string | null) => void;

    showProfile: boolean;
    setShowProfile: (showProfile: boolean) => void;
}

export interface IGroups {
    id: string;
    group_name: string;
    group_profile_picture: string;
}

export interface IGroupProfileData {
    group: IGroups;
    isProcessing: boolean;
}

export interface IGroupProfileDetail {
    id: string;
    created_at: Date;
    group_description: string;
    group_name: string;
    group_profile_picture: string;
}

export interface IGroupProfileList {
    groups: IGroups[];
    fetchNextPage: (options?: FetchNextPageOptions | undefined) => Promise<InfiniteQueryObserverResult<InfiniteData<any, unknown>, Error>>;
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    isProcessing: boolean;
}

export interface IGroupProfileDetailPopUp {
    groupMember: {
        leftGroupMt: UseMutationResult<unknown, Error, void, unknown>;
    }
    group: {
        id: string;
        created_at: Date;
        group_description: string;
        group_name: string;
        group_profile_picture: string;
        changeGroupMt: UseMutationResult<void, Error, void, unknown>;
        deleteGroupMt: UseMutationResult<void, Error, void, unknown>;
        deleteGroupProfilePictureMt: UseMutationResult<void, Error, void, unknown>
        error: Error | null;
        fileInputRef: React.RefObject<HTMLInputElement | null>;
        handleImagePreview: (event: React.ChangeEvent<HTMLInputElement, Element>) => void;
        isOwnData: boolean;
        isLoading: boolean;
    }
    isProcessing: boolean;
}