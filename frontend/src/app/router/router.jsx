import { createBrowserRouter } from "react-router";
import Layout from "../layout/Layout";
import NotFoundPage from "../../pages/NotFoundPage";
import PostsPages from "../../pages/PostsPages";
import DetailPostPage from "../../pages/DetailPostPage";
import RegisterPage from "../../pages/RegisterPage";
import AuthPage from "../../pages/AuthPage";
import ProfilePage from "../../pages/ProfilePage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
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
        element: <RegisterPage />,
      },
      {
        path: "/login",
        element: <AuthPage />,
      },
      {
        path: "/profile",
        element: <ProfilePage />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);

export default router;
