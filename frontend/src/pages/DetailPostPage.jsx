import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router";
import { axiosinstance } from "../shared/axiosInstance/axiosInstance";
import { useAuth } from "../features/AuthProvider/context/AuthContext";
import { PopularPosts } from "../widgets/PopularPost/PopularPost";
import { AlabugaPeople } from "../widgets/AlabugaPeople/AlabugaPeople";
import "./DetailPostPage.scss";

export default function DetailPostPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const auth = useAuth();
  const isAuth = Boolean(auth?.user);

  const [post, setPost] = useState(null);
  const [allPosts, setAllPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    Promise.all([
      axiosinstance.get(`/api/posts/${id}`),
      axiosinstance.get(`/api/posts/${id}/comments`),
      axiosinstance.get("/api/posts"),
    ])
      .then(([postRes, commentsRes, allPostsRes]) => {
        setPost(postRes.data);
        setComments(Array.isArray(commentsRes.data) ? commentsRes.data : []);
        setAllPosts(Array.isArray(allPostsRes.data) ? allPostsRes.data : []);
        if (postRes.data?.isLiked) {
          setIsLiked(true);
        }
      })
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  }, [id]);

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
    if (!dateString) return "";
    return new Date(dateString).toLocaleString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };
  const renderTextWithHashtags = (text) => {
    if (!text) return null;
    return text.split(/(#[a-zA-Zа-яА-ЯёЁ0-9_]+)/g).map((part, idx) =>
      part.startsWith("#") ? (
        <span key={idx} className="hashtag">
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  const handleLike = async () => {
    if (!isAuth) {
      navigate("/login");
      return;
    }

    try {
      const res = isLiked
        ? await axiosinstance.delete(`/api/posts/${id}/like`)
        : await axiosinstance.post(`/api/posts/${id}/like`);

      setPost((prev) => ({
        ...prev,
        likesCount: res.data.likesCount,
      }));
      setIsLiked(!isLiked);
    } catch (error) {
      console.error(error);
    }
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendComment = async (e) => {
    e.preventDefault();
    const text = commentText.trim();
    if (!text) return;

    try {
      const res = await axiosinstance.post(`/api/posts/${id}/comments`, {
        content: text,
      });

      setComments((prev) => [...prev, res.data]);
      setCommentText("");
      setPost((prev) => ({
        ...prev,
        commentsCount: (prev.commentsCount || comments.length) + 1,
      }));
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="detail-wrapper">
        <p className="status-text">Загрузка публикации...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="detail-wrapper">
        <p className="status-text">Публикация не найдена</p>
      </div>
    );
  }

  return (
    <div className="detail-wrapper">
      <div className="detail-page">
        <div className="detail-main">
          <button
            type="button"
            className="back-btn"
            onClick={() => navigate(-1)}
          >
            ← Публикация
          </button>
          <article className="detail-card">
            <div className="detail-header">
              <div className="avatar">{getInitials(post.author?.name)}</div>
              <div className="author-info">
                <span className="author-name">{post.author?.name}</span>
                <span className="post-date">{formatDate(post.createdAt)}</span>
              </div>
            </div>

            <p className="detail-content">
              {renderTextWithHashtags(post.content)}
            </p>

            <div className="detail-footer">
              <div className="detail-actions">
                <button
                  type="button"
                  className={`action-btn ${isLiked ? "liked" : ""}`}
                  onClick={handleLike}
                >
                  {isLiked ? "❤️" : "🤍"} {post.likesCount || 0}
                </button>

                <span className="action-stat">
                  💬 {comments.length}
                </span>
              </div>

              <button
                type="button"
                className="share-btn"
                onClick={handleShare}
              >
                🔗 {copied ? "Ссылка скопирована!" : "Поделиться"}
              </button>
            </div>
          </article>
          <section className="detail-comments">
            <h3 className="comments-title">
              Комментарии · {comments.length}
            </h3>

            {comments.length === 0 && (
              <p className="comments-empty">Пока нет комментариев</p>
            )}

            {isAuth ? (
              <form className="comment-box" onSubmit={handleSendComment}>
                <textarea
                  placeholder="Ваш комментарий"
                  maxLength={1000}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />
                <div className="comment-box__bottom">
                  <span className="char-counter">
                    {commentText.length} / 1000
                  </span>
                  <button
                    type="submit"
                    className="send-btn"
                    disabled={!commentText.trim()}
                  >
                    Отправить ✈️
                  </button>
                </div>
              </form>
            ) : (
              <div className="login-box">
                <Link to="/login" className="login-prompt">
                  Войдите в аккаунт, чтобы оставить комментарий
                </Link>
              </div>
            )}

            {comments.length > 0 && (
              <div className="comments-list">
                {comments.map((comment) => (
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
          </section>
        </div>
        <aside className="sidebar-column">
           <PopularPosts posts={allPosts} /> 
          <AlabugaPeople /> 
        </aside>
      </div>
    </div>
  );
}
