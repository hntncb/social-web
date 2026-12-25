import { useState } from "react";
import api from "@/shared/services/api";
import { Button } from "@/shared/components/Button";

const getFriendList = async (username) => {
    try {
        const response = await api.get(`/v1/users/search/${username}`);
        return response.data;
    } catch (error) {
        console.error("Lỗi lấy danh sách bạn bè:", error);
    }
};

export const SearchUser = () => {
    const [username, setUsername] = useState("");

    return (
        <div className="flex flex-row p-2 gap-5">
            <input
                value={username}
                className="border"
                onChange={(e) => setUsername(e.target.value)}
            />
            <Button onClick={() => getFriendList(username)}>Tìm</Button>
        </div>
    );
};