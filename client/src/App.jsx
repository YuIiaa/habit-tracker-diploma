import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import { useAuth } from "./context/AuthContext";

function App() {
  const { token } = useAuth();

  return (
    <BrowserRouter>
      {!token && (
        <nav style={styles.nav}>
          <Link style={styles.link} to="/login">
            Login
          </Link>
          <Link style={styles.link} to="/register">
            Register
          </Link>
        </nav>
      )}

      <Routes>
        <Route path="/" element={token ? <DashboardPage /> : <Navigate to="/login" />} />
        <Route path="/login" element={!token ? <LoginPage /> : <Navigate to="/" />} />
        <Route path="/register" element={!token ? <RegisterPage /> : <Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

const styles = {
  nav: {
    padding: "20px",
    display: "flex",
    gap: "12px",
    background: "#fff",
    borderBottom: "1px solid #ddd",
  },
  link: {
    textDecoration: "none",
    color: "#2563eb",
    fontWeight: "bold",
  },
};

export default App;