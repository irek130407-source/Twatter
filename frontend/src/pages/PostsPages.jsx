import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router";
import { axiosinstance } from "../shared/axiosInstance/axiosInstance";
import { useAuth } from "../features/AuthProvider/context/AuthContext";
import { PopularPosts } from "../widgets/PopularPost/PopularPost";
import { AlabugaPeople } from "../widgets/AlabugaPeople/AlabugaPeople";
import "./PostsPages.scss";

export default function PostsPages() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState({});
  const [openComments, setOpenComments] = useState({});
  const [commentText, setCommentText] = useState({});

  const auth = useAuth();
  const isAuth = Boolean(auth?.user);
  const navigate = useNavigate();

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const res = await axiosinstance.get("/api/posts");
      setPosts(Array.isArray(res.data) ? res.data : []);

    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    axiosinstance
      .get("/api/posts")
      .then((res) => setPosts(res.data))
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  }, []);

  const getInitials = (name) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString("ru-RU", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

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

  const popularPosts = [...posts]
    .sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0))
    .slice(0, 5);

  const peopleList = [
    { id: 1, name: "Тимур Шагивалеев", role: "Генеральный директор ОЭЗ «Алабуга»" },
    { id: 2, name: "Эльвира Фомина", role: "Образовательный кластер «Алабуга»" },
    { id: 3, name: "Артём Галиев", role: "Кадровое направление ОЭЗ" },
    { id: 4, name: "Никита Пенькевич", role: "Руководитель аппарата гендиректора" },
  ];

  if (loading) {
    return (
      <div className="posts-wrapper">
        <p className="status-text">Загрузка ленты...</p>
      </div>
    );
  }

  return (
    <div className="posts-wrapper">
      <div className="posts-page">
        <div className="feed-column">
          <div className="feed-header">
            <h2>Лента</h2>
            <button
              className="refresh-btn"
              onClick={fetchPosts}
              title="Обновить ленту"
            >
              ↻
            </button>
          </div>

          {posts.length === 0 ? (
            <p className="status-text">Постов пока нет</p>
          ) : (
            posts.map((post) => (
              <article
                key={post.id}
                className="post-card"
                onClick={() => navigate(`/posts/${post.id}`)}
              >
                <div className="post-header">
                  <div className="avatar">{getInitials(post.author?.name)}</div>
                  <div className="author-info">
                    <span className="author-name">{post.author?.name}</span>
                    <span className="post-date">{formatDate(post.createdAt)}</span>
                  </div>
                </div>
                <p className="post-content">{post.content}</p>
                <div className="post-footer">
                  <div className="post-actions">
                    <button
                      className={`action-btn ${isLiked[post.id] ? "liked" : ""}`}
                      onClick={(e) => handleLike(e, post.id)}
                    >
                      {isLiked[post.id] ? "❤️" : "🤍"} {post.likesCount || 0}
                    </button>

                    <button
                      className="action-btn"
                      onClick={(e) => handleToggleComments(e, post.id)}
                    >
                      💬 {post.commentsCount || 0}
                    </button>
                  </div>

                  <Link
                    to={`/posts/${post.id}`}
                    className="details-link"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Подробнее ↗
                  </Link>
                </div>
                {openComments[post.id] && (
                  <div
                    className="comments-section"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {openComments[post.id].length === 0 ? (
                      <p className="comments-empty">Комментариев пока нет</p>
                    ) : (
                      <div className="comments-list">
                        {openComments[post.id].map((comment) => (
                          <div key={comment.id} className="comment-item">
                            <div className="comment-header">
                              <div className="avatar avatar--small">
                                {getInitials(comment.author?.name)}
                              </div>
                              <div className="author-info">
                                <span className="author-name">
                                  {comment.author?.name}
                                </span>
                                <span className="post-date">
                                  {formatDate(comment.createdAt)}
                                </span>
                              </div>
                            </div>
                            <p className="comment-body">{comment.content}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {isAuth ? (
                      <form
                        className="comment-form"
                        onSubmit={(e) => handleSendComment(e, post.id)}
                      >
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
                      <Link to="/login" className="login-prompt">
                        Войти, чтобы ответить
                      </Link>
                    )}
                  </div>
                )}
              </article>
            ))
          )}
        </div>
       <aside className="sidebar-column">
        <PopularPosts posts={posts} />
        <AlabugaPeople />
      </aside>
      </div>
    </div>
  );
}

