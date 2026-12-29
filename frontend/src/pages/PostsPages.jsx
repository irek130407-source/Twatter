import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router";
import { axiosinstance } from "../shared/axiosInstance/axiosInstance";

export default function PostsPages() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState({});
  const [openComments, setOpenComments] = useState({});
  const [commentText, setCommentText] = useState({});

  const isAuth = Boolean(localStorage.getItem("accessToken"));
  const navigate = useNavigate();

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const res = await axiosinstance.get("/api/posts");
      setPosts(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleLike = async (e, postId) => {
    e.stopPropagation();

    if (!isAuth) {
      navigate("/login");
      return;
    }

    try {
      const liked = isLiked[postId];
      let res;

      if (liked) {
        res = await axiosinstance.delete(`/api/posts/${postId}/like`);
      } else {
        res = await axiosinstance.post(`/api/posts/${postId}/like`);
      }

      setPosts(
        posts.map((post) => {
          if (post.id === postId) {
            return { ...post, likesCount: res.data.likesCount };
          }
          return post;
        })
      );

      setIsLiked({ ...isLiked, [postId]: !liked });
    } catch (error) {
      console.error(error);
    }
  };

  const handleToggleComments = async (e, postId) => {
    e.stopPropagation();

    if (openComments[postId]) {
      const copy = { ...openComments };
      delete copy[postId];
      setOpenComments(copy);
      return;
    }

    try {
      const res = await axiosinstance.get(`/api/posts/${postId}/comments`);
      setOpenComments({ ...openComments, [postId]: res.data });
    } catch (error) {
      console.error(error);
    }
  };

  const handleSendComment = async (e, postId) => {
    e.preventDefault();
    e.stopPropagation();

    const text = (commentText[postId] || "").trim();
    if (!text) return;

    try {
      const res = await axiosinstance.post(`/api/posts/${postId}/comments`, {
        content: text,
      });

      setOpenComments({
        ...openComments,
        [postId]: [...(openComments[postId] || []), res.data],
      });

      setCommentText({ ...commentText, [postId]: "" });

      setPosts(
        posts.map((post) => {
          if (post.id === postId) {
            return { ...post, commentsCount: (post.commentsCount || 0) + 1 };
          }
          return post;
        })
      );
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return <p>Загрузка....</p>;
  }

  return (
    <>
      <div>
        <h2>Лента</h2>
        <button onClick={fetchPosts}>↻</button>
      </div>

      {posts.map((post) => (
        <div key={post.id} onClick={() => navigate(`/posts/${post.id}`)}>
          <h2>{post.author?.name}</h2>
          <p>{post.content}</p>

          <div>
            <button onClick={(e) => handleLike(e, post.id)}>
              {isLiked[post.id] ? "❤️" : "🤍"} {post.likesCount}
            </button>
            <button onClick={(e) => handleToggleComments(e, post.id)}>
              💬 {post.commentsCount}
            </button>
          </div>

          {openComments[post.id] && (
            <div onClick={(e) => e.stopPropagation()}>
              {openComments[post.id].length === 0 ? (
                <p>Комментариев пока нет</p>
              ) : (
                openComments[post.id].map((comment) => (
                  <div key={comment.id}>
                    <strong>{comment.author?.name}: </strong>
                    <span>{comment.content}</span>
                  </div>
                ))
              )}

              {isAuth ? (
                <form onSubmit={(e) => handleSendComment(e, post.id)}>
                  <input
                    type="text"
                    placeholder="Написать комментарий..."
                    value={commentText[post.id] || ""}
                    onChange={(e) =>
                      setCommentText({
                        ...commentText,
                        [post.id]: e.target.value,
                      })
                    }
                  />
                  <button type="submit">Отправить</button>
                </form>
              ) : (
                <Link to="/login">Войти, чтобы ответить</Link>
              )}
            </div>
          )}
        </div>
      ))}
    </>
  );
}
