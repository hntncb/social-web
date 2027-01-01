import { useNavigate, useParams } from 'react-router-dom';
import { ChatForm } from '../features/chat/components/ChatForm';
import { useChat } from '../features/chat/hooks/useChat';
import { useFriends } from '../features/friend/hooks/useFriends';
import { FriendList } from '../features/friend/components/FriendList';

export const ChatPage = () => {
  const navigate = useNavigate();
  const params = useParams();
  const receiverId = params['*'];

  const { message, setMessage, messages, sendMessage, bottomRef } = useChat();
  const { friendList } = useFriends();

  return (
    <div className="flex max-h-screen">
      <aside className="w-64 border-r p-2">
        <FriendList
          friends={friendList}
          onSelect={(friend) => {navigate(`/chat/${friend.friendUserId}`)}}
        />
      </aside>

      <section className="flex-1">
        {receiverId ? (
          <ChatForm
            message={message}
            setMessage={setMessage}
            messages={messages}
            sendMessage={sendMessage}
            bottomRef = {bottomRef}
          />
        ) : (
          <p>Chọn một người bạn để bắt đầu chat</p>
        )}
      </section>
    </div>
  );
};