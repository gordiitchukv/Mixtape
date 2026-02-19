import { createBrowserRouter } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import PrivateRoute from "./PrivateRoute";

import Login from "../pages/Login";
import Register from "../pages/Register";
import Home from "../pages/Home";
import Profile from "../pages/Profile";
import EditProfile from "../pages/EditProfile";
import CreatePlaylist from "../pages/CreatePlaylist";
import PlaylistView from "../pages/PlaylistView";
import EditPlaylist from "../pages/EditPlaylist";
import PublicUserProfile from "../pages/PublicUserProfile";
import TrackPage from "../pages/TrackPage";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },

  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <Home /> },

      {
        element: <PrivateRoute />,
        children: [
          { path: "profile", element: <Profile /> },
          { path: "profile/edit", element: <EditProfile /> },
          { path: "playlists/create", element: <CreatePlaylist /> },
          { path: "playlists/:id/edit", element: <EditPlaylist /> },
        ],
      },

      { path: "playlists/:id", element: <PlaylistView /> },
      { path: "users/:id", element: <PublicUserProfile /> },
      { path: "tracks/:id", element: <TrackPage /> },
    ],
  },
]);
