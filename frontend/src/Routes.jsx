
import React, { useEffect } from "react";
import { useNavigate, useRoutes, useLocation } from "react-router-dom";

import Dashboard from "./components/dashboard/Dashboard";
import Profile from "./components/user/Profile";
import Login from "./components/auth/Login";
import Signup from "./components/auth/Signup";

import { useAuth } from "./authContext";

const ProjectRoutes = () => {
  const { currentUser, setCurrentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const userIdFromStorage = localStorage.getItem("userId");

    if (userIdFromStorage && !currentUser) {
      setCurrentUser(userIdFromStorage);
    }

    if (!userIdFromStorage) {
      if (location.pathname !== "/auth" &&
          location.pathname !== "/signup") {
        navigate("/auth", { replace: true });
      }
    } else if (
      location.pathname === "/auth" ||
      location.pathname === "/signup"
    ) {
      navigate("/", { replace: true });
    }
  }, [currentUser, navigate, location.pathname, setCurrentUser]);

  const element = useRoutes([
    {
      path: "/",
      element: <Dashboard />,
    },
    {
      path: "/auth",
      element: <Login />,
    },
    {
      path: "/signup",
      element: <Signup />,
    },
    {
      path: "/profile",
      element: <Profile />,
    },
  ]);

  return element;
};

export default ProjectRoutes;
