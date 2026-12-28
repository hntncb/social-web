import { useNavigate } from "react-router-dom";

import { useFriends } from "../features/friend/hooks/useFriends";
import { FriendList } from "../features/friend/components/FriendList";
import { SearchUser } from "../features/friend/components/searchUser";
import { FriendInvites } from "../features/friend/components/FriendInvites";

export const FriendsPage = () => {
    const navigate = useNavigate();

    const {
        friendList,
        inviteFriendList,
        updateFriendStatus,
        searchFriend,
        friendSearchList,
        addFriend
    } = useFriends();

    const handleSelect = (friend: any) => {
        navigate(`/user/${friend.friendUserId }`)
    };

    return (
        <main className="flex flex-col p-2 gap-5">
            <SearchUser 
                searchFriend={searchFriend}
            />
            <FriendList
                friends={friendSearchList}
                showOptionsButton={true}
                onUpdateStatus={updateFriendStatus}
                addFriend={addFriend}
                onSelect={handleSelect}
                onChat={(friend) =>
                    navigate(`/chat/${friend.friendUserId}`)
                }
            />

            <FriendInvites
                invites={inviteFriendList}
                onUpdateStatus={updateFriendStatus}
            />

            <div>
                <p>Friend List</p>

                <FriendList
                    friends={friendList}
                    showOptionsButton={true}
                    onUpdateStatus={updateFriendStatus}
                    addFriend={addFriend}
                    onSelect={handleSelect}
                    onChat={(friend) =>
                        navigate(`/chat/${friend.friendUserId}`)
                    }
                />
            </div>

            <div>
                <p>Recommend Friend</p>
                <p>đang phát triển</p>
            </div>

        </main>
    );
};