import { useEffect } from "react";
import { Outlet } from "react-router";
import { axiosinstance } from "../../shared/axiosInstance/axiosInstance";
import { authStorage } from "../../shared/lib/storage/authStorage";
import Header from "../../widgets/Header/ui/Header";
import { useAuth } from "../../features/AuthProvider/context/AuthContext";

function Layout() {
  const { setActualyUser, user } = useAuth();

  useEffect(() => {
    axiosinstance
      .post("/api/auth/login", {
        email: "boris@example.com",
        password: "user123",
      })
      .then(({ data }) => {
        authStorage.setTokens({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        });
        setActualyUser(data.user);
      });
  }, []);

  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
    </>
  );
}

export default Layout;
