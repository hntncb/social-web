import { Outlet } from 'react-router-dom';
import { Button } from '../shared/components/Button';
import { useNavigate } from 'react-router-dom';
import { NotificationProvider } from '../features/notification/NotificationProvider';

export const NavLayout = () => {
  const navigate = useNavigate();
  const userId = localStorage.getItem('current_id');
  const LogOut = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('current_id');
    navigate('/login');
  };
  const SelfInfomation = () => {
    navigate(`/user/${userId}`);
  };
  const HomePage = () => {
    navigate('/listpost/0');
  };
  const ChatPage = () => {
    navigate('/chat');
  };
  const NotificationPage = () => {
    navigate('/notifications');
  };
  const FriendsPage = () => {
    navigate('/friends');
  };

  return (
    <div className="flex overflow-hidden flex-col ">
      <header className="sticky top-0 flex gap-4 border bg-mist-300 p-5">
        <Button
          onClick={() => {
            HomePage();
          }}
        >
          Trang chủ
        </Button>
        {window.location.pathname !== `/user/${userId}` && (
          <Button
            onClick={() => {
              SelfInfomation();
            }}
          >
            Tôi
          </Button>
        )}
        <Button
          onClick={() => {
            ChatPage();
          }}
        >
          Chat
        </Button>
        <Button
          onClick={() => {
            FriendsPage();
          }}
        >
          Bạn bè
        </Button>
        <Button
          onClick={() => {
            NotificationPage();
          }}
        >
          Thông báo
        </Button>
        <Button
          onClick={() => {
            LogOut();
          }}
        >
          Đăng xuất
        </Button>
      </header>
      <main>
        <NotificationProvider>
          <Outlet />
        </NotificationProvider>
      </main>
    </div>
  );
};
