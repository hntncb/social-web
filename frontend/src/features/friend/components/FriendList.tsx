import { Button } from "@/shared/components/Button";

type Friend = {
    id: number;
    friendUserId: number;
    username: string;
};

type FriendListProps = {
    friends: Friend[];
    onChat?: (friend: Friend) => void;
    onSelect?: (friend: Friend) => void;
    showOptionsButton?: boolean;
    onUpdateStatus: (friendId: string, status: string) => void;
    addFriend: (friendId: string) => void,
};

export const FriendList = ({
    friends,
    onChat,
    onSelect,
    showOptionsButton = false,
    onUpdateStatus,
    addFriend
}: FriendListProps) => {
    const userId = localStorage.getItem('current_id');
    return (
        <div className="flex flex-col gap-2">
            {friends.length > 0 ? (
                friends.map((friend) => (
                    <div
                        key={friend.id}
                        className="flex items-center justify-between p-2 cursor-pointer bg-amber-100"
                    >
                        <span onClick={() => {
                            onSelect?.(friend)
                        }}>
                            {friend.username}
                        </span>

                        {(showOptionsButton && String(friend.id) !== String(userId)) && (
                            <div className="flex flex-row gap-2">
                                <Button className="border=0 text-blue-500" onClick={() => onChat?.(friend)}>
                                    Chat
                                </Button>
                                {friend.friendUserId ?
                                (<Button className="border=0 text-blue-500" onClick={() => onUpdateStatus(String(friend.id), "cancelled")}>
                                    Hủy kết bạn
                                </Button>):(<Button className="border=0 text-blue-500" onClick={() => addFriend(String(friend.id))}>
                                    Kết bạn
                                </Button>)}
                            </div>
                        )}
                    </div>
                ))
            ) : (
                <p>Chưa có</p>
            )}
        </div>
    );
};