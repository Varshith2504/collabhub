import { useState, useEffect } from "react";
import "./styles/global.css";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProjectListPage from "./pages/ProjectListPage";
import CreateProjectPage from "./pages/CreateProjectPage";
import DashboardPage from "./pages/DashboardPage";
import Navbar from "./components/Navbar";
import ProfilePage from "./pages/ProfilePage";
import NotificationsPage from "./pages/NotificationsPage";
import LeftSidebar from "./components/LeftSidebar";
import ProjectDetails from "./pages/ProjectDetails";

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem("collab_user");
    return saved ? JSON.parse(saved) : null;
  });

  // Single unified page state — handles both auth and app pages
  const [page, setPage] = useState(() => {
    const savedUser = sessionStorage.getItem("collab_user");
    const savedPage = sessionStorage.getItem("collab_page");
    if (savedUser) return savedPage || "dashboard";
    return savedPage || "login";
  });
  const [theme, setTheme] = useState(
    () => localStorage.getItem("collab_theme") || "dark"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    const handlePageChange = (e) => {
      setPage(e.detail);
      sessionStorage.setItem("collab_page", e.detail);
    };
    window.addEventListener('changePage', handlePageChange);
    return () => window.removeEventListener('changePage', handlePageChange);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((t) => {
      const next = t === "dark" ? "light" : "dark";
      localStorage.setItem("collab_theme", next);
      return next;
    });
  };

  useEffect(() => {
    const handleAuthError = () => handleLogout();
    window.addEventListener('authError', handleAuthError);
    return () => window.removeEventListener('authError', handleAuthError);
  }, []);

  const handleLogin = (data) => {
    const userData = { ...data.student, token: data.token };
    sessionStorage.setItem("collab_user", JSON.stringify(userData));
    sessionStorage.setItem("collab_page", "dashboard");
    setUser(userData);
    setPage("dashboard");
  };

  const handleLogout = () => {
    sessionStorage.removeItem("collab_user");
    sessionStorage.removeItem("collab_page");
    setUser(null);
    setPage("login");
  };

  const updatePage = (p) => {
    setPage(p);
    sessionStorage.setItem("collab_page", p);
  };

  // --- Auth / pre-login screens ---
  if (!user) {

    if (page === "register")
      return (
        <RegisterPage
          onRegistered={handleLogin}
          onGoLogin={() => setPage("login")}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      );

    // Default: login
    return (
      <LoginPage
        onLogin={handleLogin}
        onGoRegister={() => setPage("register")}
        theme={theme}
        toggleTheme={toggleTheme}
      />
    );
  }

  // --- Authenticated app ---
  return (
    <>
      <div className="mesh-bg" />
      <Navbar
        user={user}
        page={page}
        setPage={updatePage}
        onLogout={handleLogout}
        theme={theme}
        toggleTheme={toggleTheme}
      />
       <LeftSidebar
      user={user}
      theme={theme}
      toggleTheme={toggleTheme}
      onLogout={handleLogout}
    />

      <main className="main-content">
        {page === "projects" && <ProjectListPage user={user} />}
        {page === "create" && <CreateProjectPage user={user} onCreated={() => updatePage("dashboard")} />}
        {page === "dashboard" && <DashboardPage user={user} />}
        {page === "profile" && <ProfilePage user={user} onUpdateUser={(u) => setUser(u)} setPage={updatePage} />}
        {page === "notifications" && <NotificationsPage user={user} />}
        {page === "details" && <ProjectDetails user={user} />}
      </main>
    </>
  );
}