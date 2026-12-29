import { useNavigate } from "react-router";
import "./PopularPost.scss";

export function PopularPosts({ posts }) {
  const navigate = useNavigate();

  const popularPosts = [...posts]
    .sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0))
    .slice(0, 5);

  return (
    <div className="sidebar-box">
      <h3>Самые популярные</h3>
      <div className="popular-list">
        {popularPosts.map((post, index) => (
          <div
            key={post.id}
            className="popular-item"
            onClick={() => navigate(`/posts/${post.id}`)}
          >
            <span className="popular-rank">{index + 1}</span>
            <div className="popular-info">
              <div className="popular-author">{post.author?.name}</div>
              <p className="popular-text">{post.content}</p>
              <div className="popular-stats">
                Лайки · {post.likesCount || 0} &nbsp; Комментарии ·{" "}
                {post.commentsCount || 0}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
