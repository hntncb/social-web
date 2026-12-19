import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from "react";
import api from "@/shared/services/api";
import { Button } from "@/shared/components/Button"
export const FriendForm = () => {
    const navigate = useNavigate();

    const [friendList, setFriendList] = useState([]);
    const [inviteFriendList, setInviteFriendList] = useState([]);

    const getFriendList = async () => {
        try {
            const response = await api.get("/v1/friend");
            const all = Object.values(response.data.data ?? {});

            setFriendList(all.filter((f) => f.status === "accepted"));
            setInviteFriendList(all.filter((f) => f.status === "pending"));
        } catch (error) {
            console.error("Lỗi lấy danh sách bạn bè:", error);
        }
    };
    
    const updateFriendStatus = async (friendId, status) => {
        try {
            const response = await api.patch("/v1/friend",
                {
                    "friendId" : friendId,
                    "status": status
                }
            );
            if(response){
                setFriendList(response.data.data);
            }
            
        } catch (error) {
            console.error("Lỗi bạn bè:", error);
        }
    };

    useEffect(() => {
        getFriendList();
    }, []);

    return (
        <div>
            <main className='flex flex-col p-2 gap-5'>
                <div>
                    <p>Invite Friend</p>
                    {inviteFriendList.map((friend) => (
                        <div key={friend.id} className='flex flex-row p-2 gap-5 bg-amber-100'>
                            <span>{friend.username}</span>
                            <Button onClick={() => updateFriendStatus(friend.id, "accepted")}>
                                Accept
                            </Button>
                            <Button onClick={() => updateFriendStatus(friend.id, "rejected")}>
                                Reject
                            </Button>
                        </div>
                    ))}
                </div>

                <div>
                    <p>Friend list</p>
                    {friendList.length > 0 ? (
                        friendList.map((friend) => (
                            <div className='flex flex-row p-2 gap-5 bg-amber-100'>
                                <Button key={friend.friendUserId}>{friend.username} cla</Button>
                                <Button onClick={()=>{navigate(`/chat/${friend.friendUserId}`)}}>Chat</Button>
                            </div>
                        ))
                    ) : (
                        <p>Chưa có bạn bè</p>
                    )}
                </div>

                <div>
                    <p>Recommend Friend</p>
                </div>
            </main>
        </div>
    );
};
