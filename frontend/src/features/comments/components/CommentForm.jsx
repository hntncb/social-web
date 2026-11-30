import { useEffect, useState } from 'react';
import { useGetPostComment } from '../../comments/hooks/useGetPostComment';
import { useParams } from 'react-router-dom';
import { CommentItem } from './CommentItem';
import { CreateCommentForm } from './CreateCommentForm';

export const CommentForm = () => {
  const [comment, setComment] = useState([]);
  const [onNewItem, setNewItem] = useState(0);
  const [listReply, setlistReply] = useState({});
  const { handleGetPostComment, loading, error } = useGetPostComment();

  const hasNewItem = () => {
    setNewItem((onNewItem) => onNewItem + 1);
  };

  const getComment = async () => {
    const response = await handleGetPostComment(postId);

    setComment(response.data);

    const reply = response.data.reduce((acc, item) => {
      if (item?.parentId) {
        if (!acc[item.parentId]) {
          acc[item.parentId] = [];
        }
        acc[item.parentId].push(item);
      }

      return acc;
    }, {});
    setlistReply(reply);
  };

  const renderComment = (item) => {
    return (
      <div key={item.id} className="ml-6 border-l">
        <CommentItem item={item} hasNewItem={hasNewItem} />

        {listReply[item.id]?.map((reply) => renderComment(reply))}
      </div>
    );
  };

  const { postId } = useParams();

  useEffect(() => {
    getComment();
  }, [postId, onNewItem]);

  return (
    <main>
      <div className="flex w-full flex-col items-center gap-3">
        <CreateCommentForm hasNewItem={hasNewItem} />
        {comment
          .filter((item) => item.parentId === null)
          .map((item, index) => (
            <article
              key={item.id || index}
              className="flex w-full max-w-xl flex-col gap-2 rounded-md border border-b-black bg-red-100 p-4"
            >
              <CommentItem item={item} hasNewItem={hasNewItem} />

              {listReply[item.id]?.map((reply) => renderComment(reply))}
            </article>
          ))}
      </div>
    </main>
  );
};
