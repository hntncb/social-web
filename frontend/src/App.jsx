import { Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from './pages/LoginPage';
import { NavLayout } from './pages/NavLayout';
import { RegisterPage } from './pages/RegisterPage';
import { PostPage } from './pages/PostPage';
import { FriendsPage } from './pages/FriendPage';
import { ListPostPage } from './pages/ListPostPage';
import { UserInformationPage } from './pages/UserInformationPage';
import { ChatPage } from './pages/ChatPage';
import { NotificationPage } from './pages/NotificationPage';
import { ToastContainer } from 'react-toastify';

function App() {
  return (
    <div>
      <ToastContainer position="top-right" autoClose={3000} />
      <Routes>
        <Route path="/" element={<Navigate to = "/listpost/1" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={<NavLayout />}>
          <Route path="/listpost/:currentPage" element={<ListPostPage />} />
          <Route path="/post/:postId" element={<PostPage />} />
          <Route path="/user/:userId" element={<UserInformationPage />} />
          <Route path="/friends" element={<FriendsPage />} />
          <Route path="/chat/*" element={<ChatPage />} />
          <Route path="/notifications" element={<NotificationPage />} />
        </Route>
      </Routes>
    </div>
  );
}

export default App;