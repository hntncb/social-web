import { useEffect, useState } from "react";
import api from "@/shared/services/api";

export const useFriends = () => {
    const [friendList, setFriendList] = useState([]);
    const [inviteFriendList, setInviteFriendList] = useState([]);
    const [friendSearchList, setFriendSearchList] = useState([]);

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
    const searchFriend = async (username) => {
        try {
            const response = await api.get(`/v1/users/search/${username}`);
            const friends = [response.data.data]
            
            setFriendSearchList(friends);
            
        } catch (error) {
            console.error("Lỗi lấy danh sách bạn bè:", error);
        }
    };
    const addFriend = async (friendId) => {
        try {
            const response = await api.post(`/v1/friend/`,{
                friendId: friendId,
            });

            return response;
        } catch (error) {
            console.error("Lỗi lấy danh sách bạn bè:", error);
        }
    };
    const updateFriendStatus = async (friendId, status) => {
        try {
            const response = await api.patch("/v1/friend",
                {
                    friendId : friendId,
                    status: status
                }
            );
            if(response){
                setFriendList(response.data.data);
            }
            await getFriendList();
        } catch (error) {
            console.error("Lỗi bạn bè:", error);
        }
    };
    
    useEffect(() => {
        getFriendList();
    }, []);
    console.log(inviteFriendList);
    return {
        friendList,
        inviteFriendList,
        updateFriendStatus,
        getFriendList,
        searchFriend,
        friendSearchList,
        addFriend
    };
}