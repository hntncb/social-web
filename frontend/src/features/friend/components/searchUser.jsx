import { useState } from "react";
import { Button } from "@/shared/components/Button";

export const SearchUser = ({
    searchFriend
}) => {
    const [username, setUsername] = useState("");
    return (
        <div className="flex flex-row p-2 gap-5">
            <input
                value={username}
                className="border"
                placeholder="Nhập username"
                onEnter
                onChange={(e) => setUsername(e.target.value)}
            />
            <Button onClick={() => searchFriend(username)}>Tìm</Button>
        </div>
    );
};