import { useEffect, useState } from "react";
import { Link } from "react-router";
import { axiosinstance } from "../shared/axiosInstance/axiosInstance";
import "./ProfilePage.scss";
import Loader from "../shared/ui/Loader/Loader";

const formatDate = (isoString) => {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function ProfilePage() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      axiosinstance.get("/api/auth/me").then(({ data }) => setUser(data));
    } catch (err) {
      setError(err.response?.data?.message || "Не удалось загрузить профиль");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const initial = user?.name ? user.name[0].toUpperCase() : "?";

  if (isLoading) return <Loader />;

  return (
    <main className="profile-page">
      <div className="profile-page__container">
        <div className="profile-page__top">
          <h2 className="profile-page__title">Профиль</h2>
          <Link to="/" className="profile-page__back-btn">
            ← В ленту
          </Link>
        </div>

        {error && <div className="profile-page__error">{error}</div>}

        {user && (
          <section className="profile-page__card">
            <div className="profile-page__banner" />

            <div className="profile-page__body">
              <div className="profile-page__header">
                <div className="profile-page__avatar">{initial}</div>
                <span className="profile-page__badge">Участник Твабуги</span>
              </div>

              <div className="profile-page__user-info">
                <h3 className="profile-page__name">{user.name}</h3>
                <span className="profile-page__email">{user.email}</span>
              </div>

              <div className="profile-page__stats-grid">
                <div className="profile-page__stat-box">
                  <span className="profile-page__stat-label">ID аккаунта</span>
                  <span className="profile-page__stat-value profile-page__stat-value--accent">
                    #{user.id}
                  </span>
                </div>

                <div className="profile-page__stat-box">
                  <span className="profile-page__stat-label">
                    Дата регистрации
                  </span>
                  <span className="profile-page__stat-value">
                    {formatDate(user.createdAt)}
                  </span>
                </div>

                <div className="profile-page__stat-box">
                  <span className="profile-page__stat-label">Обновлён</span>
                  <span className="profile-page__stat-value">
                    {formatDate(user.updatedAt)}
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default ProfilePage;
