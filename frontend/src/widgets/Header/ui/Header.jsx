import { Link, NavLink } from 'react-router';
import { useAuth } from '../../../features/AuthProvider/context/AuthContext';
import '../style/header.scss';
import UserIcon from '../../../shared/UserIcon/UsereIcon';
import UserAvatar from '../../../shared/ui/UserAvatar/UserAvatar';

function Header() {
  const { logOut, user } = useAuth();

  return (
    <>
      <header className="header">
        <div className="header__container">
          <Link className="header__logo" to="/">
            <figure className="header__logo__icon">
              <img src="/twatter-logo.svg" alt="" />
            </figure>
            <h1 className="header__logo__title">Твабуга</h1>
          </Link>
          <nav className="nav-bar">
            <ul className="nav-bar__list">
              <li>
                <NavLink
                  to={'/'}
                  className={({ isActive }) => (isActive ? 'nav-link nav-link_active' : 'nav-link')}
                >
                  Home
                </NavLink>
              </li>
              {user?.role === 'guest' && (
                <>
                  <li>
                    <NavLink
                      to={'/register'}
                      className={({ isActive }) =>
                        isActive ? 'nav-link nav-link_active' : 'nav-link'
                      }
                    >
                      Register
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to={'/login'}
                      className={({ isActive }) =>
                        isActive ? 'nav-link nav-link_active' : 'nav-link'
                      }
                    >
                      Login
                    </NavLink>
                  </li>
                </>
              )}
            </ul>
          </nav>
          <div className="profile-bar">
            {user?.role === 'user' ? (
              <>
                <button className="logout" onClick={() => logOut()}>
                  Выйти
                </button>
                <Link className="profile-bar__icon" to="/profile" aria-label="Мой профиль">
                  <UserAvatar name={user.name} />
                </Link>
              </>
            ) : (
              <>
                <UserIcon />
              </>
            )}
          </div>
        </div>
      </header>
    </>
  );
}

export default Header;
