import { Button } from "@/shared/components/Button";

export const FriendInvites = ({
    invites,
    onUpdateStatus
}) => {
    return (
        <div>
            <p>Invite Friend</p>

            {invites.map((friend) => (
                <div
                    key={friend.id}
                    className="flex items-center gap-5 p-2 bg-amber-100"
                >
                    <span>{friend.username}</span>

                    <Button
                        onClick={() =>
                            onUpdateStatus(friend.id, "accepted")
                        }
                    >
                        Accept
                    </Button>

                    <Button
                        onClick={() =>
                            onUpdateStatus(friend.id, "rejected")
                        }
                    >
                        Reject
                    </Button>
                </div>
            ))}
        </div>
    );
};