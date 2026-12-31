import cn from "../cores/cn_core";
import Loading from "../loading/Loading";
import type { IGroupMemberList } from "./group-member_model";
import GroupMemberData from "./GroupMemberData";

export default function GroupMemberList(props: IGroupMemberList) {
    return (
        <div className="p-2.5 overflow-y-auto h-full flex flex-col gap-2.5">
            <div className="flex flex-col gap-2">
                {props.members.map((member) => {
                    return (
                        <GroupMemberData 
                            isProcessing={props.isProcessing}
                            kickMemberMt={props.kickMemberMt}
                            isOwnData={props.isOwnData}
                            key={`member-${member.id}`}
                            member={member} 
                        />
                    );
                })}
            </div>
            {props.members.length <= 18 ? null : (
                <div className="flex justify-center">
                    {props.isFetchingNextPage ? (
                        <Loading/>
                    ) : props.hasNextPage ? (
                        <button
                            disabled={props.isProcessing}
                            className={cn(
                                "cursor-pointer disabled:cursor-not-allowed bg-gray-400 text-gray-950", 
                                "font-medium p-1.5 text-[0.8rem] hover:bg-gray-300 transition-colors"
                            )}
                            onClick={() => props.fetchNextPage()}
                            type="button"
                        >
                            Load more
                        </button>
                    ) : (
                        <div className="text-center text-[0.8rem] text-gray-950 font-medium">
                            No more member to show
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}