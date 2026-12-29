import { useEffect } from 'react';
import { NavLink, Outlet } from 'react-router';
import { axiosinstance } from '../../shared/axiosInstance/axiosInstance';
import { authStorage } from '../../shared/lib/storage/authStorage';

function Layout() {
  useEffect(() => {
    axiosinstance
      .post('/api/auth/login', { email: 'boris@example.com', password: 'user123' })
      .then(({data}) => {
        authStorage.setTokens({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        });
        authStorage.setUser(data.user);
      });
  }, []);

  return (
    <>
      <header>
        <nav>
          <ul>
            <li>
              <NavLink
                to={'/'}
                className={({ isActive }) => (isActive ? 'nav-link nav-link_active' : 'nav-link')}
              >
                Home
              </NavLink>
            </li>
            <li>
              <NavLink
                to={'/register'}
                className={({ isActive }) => (isActive ? 'nav-link nav-link_active' : 'nav-link')}
              >
                Register
              </NavLink>
            </li>
            <li>
              <NavLink
                to={'/login'}
                className={({ isActive }) => (isActive ? 'nav-link nav-link_active' : 'nav-link')}
              >
                Login
              </NavLink>
            </li>
          </ul>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}

export default Layout;
