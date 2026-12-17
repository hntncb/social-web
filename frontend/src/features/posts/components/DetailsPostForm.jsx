import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/shared/components/Button';
import { Form } from '@/shared/components/Form';
import { useGetPostContent } from '../hooks/useGetPostContent';
import { useEditPostContent } from '../hooks/useEditPostContent';
import { CommentForm } from '../../comments/components/CommentForm';
import { toast, ToastContainer } from 'react-toastify';
import api from '../../../shared/services/api';

export const DetailsPostForm = () => {
  const [isOpen, setOpen] = useState(null);
  const [infomation, setInfomation] = useState(null);
  const [postContent, setPostContent] = useState(null);
  const { handleGetPostContent } = useGetPostContent();
  const { handleEditPostContent } = useEditPostContent();
  const navigate = useNavigate();
  
  const currentUserId = localStorage.getItem('current_id');

  const { postId } = useParams();

  const getPostContent = async () => {
    const response = await handleGetPostContent(postId);
    if (response) {
      setPostContent(response.data);
    }
  };

  useEffect(() => {getPostContent()}, [postId]);

  const editContent = async (e) => {
    e.preventDefault();

    const id = postContent.id;
    const formPost = e.target;
    const title = formPost.elements.title.value;
    const content = formPost.elements.content.value;
    const url = formPost.elements.url.value;

    const updateData = {};

    if (title.trim() === '' && content.trim() === '' && url.trim() === '') {
      toast.warning('Nhập nội dung cần thay đổi');
      return;
    }

    if (title && title.trim() !== '') {
      updateData.title = title.trim();
    }
    if (content && content.trim() !== '') {
      updateData.content = content.trim();
    }
    if (url && url.trim() !== '') {
      try {
        const parsedUrl = new URL(url);
        if (parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:') {
          updateData.url = url.trim();
        } else {
          toast.warning('URL thiếu http/https');
          return;
        }
      } catch (e) {
        toast.warning('URL không hợp lệ hoặc thiếu http/https');
        return;
      }
    }

    const response = await handleEditPostContent({ id, updateData });
    if (response) {
      toast.success('sửa thành công');
      e.target.reset();
      await getPostContent();
    }
  };

  const getUserInfomation = async (username) => {
    const response = await api.get(`/v1/users/search/${username}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        'Content-Type': 'application/json',
      },
    });
    
    const user = response.data.data;
    if(response){
      navigate(`/chat/${user.id}`);
    }
  };

  return (
    <div>
      <ToastContainer position="top-right" autoClose={3000} />
      <main className="grid min-h-screen items-center justify-center bg-indigo-200">
        <div className="flex w-fit flex-col items-center gap-4 px-20 py-5">
          Nội dung bài viết
          {postContent && currentUserId === String(postContent.authorId) && (
            <Button type="button" onClick={() => setOpen(!isOpen)} className="h-5 w-30">
              Sửa bài viết
            </Button>
          )}
          {postContent && (
            <article className="flex flex-col gap-4 border bg-amber-100 p-5">
              <b className="text-3xl">{postContent.title}</b>
              <p>Người đăng: </p>
              <Button className="bg-auto" onClick={()=>getUserInfomation(postContent.username)}>{postContent.username}</Button>
              {postContent.edited_at && (
                <p className="text-sm">Chỉnh sửa lúc: {postContent.edited_at}</p>
              )}
              <p className="border p-2 whitespace-pre-wrap">{postContent.content}</p>

              {isOpen && (
                <Form className="flex flex-col gap-2 border p-2" onSubmit={editContent}>
                  <input type="text" name="title" placeholder="Tiêu đề" />
                  <textarea type="text" rows="4" name="content" placeholder="Nội dung" />
                  <input type="text" name="url" placeholder="Link ảnh" />
                  <Button className="self-start px-4 py-2" type="submit">
                    Sửa
                  </Button>
                </Form>
              )}

              {postContent.url && (
                <img className="h-auto w-auto border p-5" src={postContent.url} />
              )}
            </article>
          )}
        </div>
        <div>
          <CommentForm />
        </div>
      </main>
    </div>
  );
};
