import { createBrowserRouter } from "react-router";
import Layout from "../layout/Layout";
import NotFoundPage from "../../pages/NotFoundPage";
import PostsPages from "../../pages/PostsPages";
import DetailPostPage from "../../pages/DetailPostPage";
import RegisterPage from "../../pages/RegisterPage";
import AuthPage from "../../pages/AuthPage";
import ProfilePage from "../../pages/ProfilePage";
import AuthProvider from "../../features/AuthProvider/provider/AuthProvider";
import Guard from "../../features/Guard/Guard";

const router = createBrowserRouter([
  {
    path: "/",
    element: <AuthProvider><Layout /></AuthProvider>,
    errorElement: <NotFoundPage />,
    children: [
      {
        path: "/",
        element: <PostsPages />,
      },
      {
        path: "/posts/:id",
        element: <DetailPostPage />,
      },
      {
        path: "/register",
        element: <Guard accessRoles={['guest']}><RegisterPage /></Guard>,
      },
      {
        path: "/login",
        element: <Guard accessRoles={['guest']}><AuthPage /></Guard>,
      },
      {
        path: "/profile",
        element: <Guard accessRoles={['user']}><ProfilePage /></Guard>,
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);

export default router;
