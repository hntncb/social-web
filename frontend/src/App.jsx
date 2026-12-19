import { Routes, Route } from 'react-router-dom';
import { LoginPage } from './pages/LoginPage';
import { NavLayout } from './pages/NavLayout';
import { RegisterPage } from './pages/RegisterPage';
import { PostPage } from './pages/PostPage';
import { FriendPage } from './pages/FriendPage';
import { ListPostPage } from './pages/ListPostPage';
import { SelfInfomationPage } from './pages/SelfInformationPage';
import { ChatPage } from './pages/ChatPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<ListPostPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<NavLayout />}>
        <Route path="/listpost/:currentPage" element={<ListPostPage />} />
        <Route path="/post/:postId" element={<PostPage />} />
        <Route path="/me" element={<SelfInfomationPage />} />
        <Route path="/friend" element={<FriendPage />} />
        <Route path="/chat/*" element={<ChatPage />} />
      </Route>
    </Routes>
  );
}

export default App;