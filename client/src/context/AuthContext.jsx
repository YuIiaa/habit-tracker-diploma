import { createContext, useContext, useEffect, useState } from "react";
import API from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || "");

  const fetchMe = async (currentToken = token) => {
    try {
      const res = await API.get("/auth/me", {
        headers: {
          Authorization: `Bearer ${currentToken}`,
        },
      });
      setUser(res.data);
    } catch (error) {
      console.error(error);
      logout();
    }
  };

  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
      fetchMe(token);
    } else {
      localStorage.removeItem("token");
      setUser(null);
    }
  }, [token]);

  const register = async (formData) => {
    const res = await API.post("/auth/register", formData);
    setToken(res.data.token);
  };

  const login = async (formData) => {
    const res = await API.post("/auth/login", formData);
    setToken(res.data.token);
  };

  const logout = () => {
    setToken("");
    setUser(null);
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        register,
        login,
        logout,
        fetchMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);