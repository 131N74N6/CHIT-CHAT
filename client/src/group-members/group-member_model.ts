import type { FetchNextPageOptions, InfiniteData, InfiniteQueryObserverResult, UseMutationResult } from "@tanstack/react-query";

export interface IGroupMemberState {
    searchedGroupMember: string;
    setSearchedGroupMember: (searchedGroupMember: string) => void

    showMemberPopUp: boolean;
    setShowMemberPopUp: (showMemberPopUp: boolean) => void;
    
    resetGroupMemberState: () => void;
}

export interface GroupMember {
    id: string;
    username: string;
    user_id: string;
    user_profile_picture: string;
}

export interface IGroupMemberData {
    isProcessing: boolean;
    isOwnData: boolean;
    member: GroupMember;
    kickMemberMt: UseMutationResult<any, Error, string, unknown>;
}

export interface IGroupMemberList {
    fetchNextPage: (options?: FetchNextPageOptions | undefined) => Promise<InfiniteQueryObserverResult<InfiniteData<GroupMember[], unknown>, Error>>
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    isProcessing: boolean;
    isOwnData: boolean;
    members: GroupMember[];
    kickMemberMt: UseMutationResult<any, Error, string, unknown>;
}

export interface GroupMembersMarks {
    groupOwnerId: string;
    name: "group-member";
}

export interface IGroupMemberPopUp {
    data: GroupMember[];
    error: Error | null;
    fetchNextPage: (options?: FetchNextPageOptions | undefined) => Promise<InfiniteQueryObserverResult<InfiniteData<GroupMember[], unknown>, Error>>
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    isOwnData: boolean;
    isLoading: boolean;
    kickMemberMt: UseMutationResult<void, Error, string, unknown>;
    isProcessing: boolean;
}