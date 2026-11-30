import { Button } from '@/shared/components/Button';
import { Form } from '@/shared/components/Form';
import { useState } from 'react';
import { useCreatePostComment } from '../hooks/useCreatePostComment';
import { useParams } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';

export const CreateCommentForm = ({ hasNewItem }) => {
  const [] = useState();
  const { handleCreatePostComment } = useCreatePostComment();

  const { postId } = useParams();

  const createComment = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const content = form.elements.namedItem('content').value;

    if (content.trim() === '') {
      toast.warning('Hãy nhập nội dung');
      return;
    }
    const response = await handleCreatePostComment({ postId, content: { content } });

    if (response.status === 201) {
      toast.success('Đã bình luận');
      hasNewItem();
      form.reset();
    }
  };

  return (
    <main>
      <ToastContainer position="top-right" autoClose={3000} />
      <Form className="flex gap-3 bg-green-200 p-2" onSubmit={createComment}>
        <textarea
          className="field-sizing-content min-w-64 resize-none border"
          rows="1"
          type="text"
          name="content"
          placeholder="Bình luận"
        />
        <Button type="submit" className="h-6 w-20">
          Gửi
        </Button>
      </Form>
    </main>
  );
};
