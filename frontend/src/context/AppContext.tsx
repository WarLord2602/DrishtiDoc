import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import axios, { type AxiosInstance } from "axios";
import type { User } from "../types";

interface AppContextValue {
  api: AxiosInstance;
  token: string | null;
  user: User | null;
  loadingAuth: boolean;
  loginUser: (token: string, user: User) => void;
  logoutUser: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: `${API_URL}/api`,
});

export function AppProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"));
  const [user, setUser] = useState<User | null>(null);
  const [loadingAuth, setLoadingAuth] = useState<boolean>(!!localStorage.getItem("token"));

  useEffect(() => {
    if (token) {
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete api.defaults.headers.common["Authorization"];
    }
  }, [token]);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      if (!token) {
        setLoadingAuth(false);
        return;
      }
      try {
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        const { data } = await api.get<{ success: boolean; user: User }>("/auth/me");
        if (data.success) {
          setUser(data.user);
        }
      } catch {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
      } finally {
        setLoadingAuth(false);
      }
    };

    fetchCurrentUser();
  }, [token]);

  const loginUser = (newToken: string, newUser: User) => {
    localStorage.setItem("token", newToken);
    api.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;
    setToken(newToken);
    setUser(newUser);
  };

  const logoutUser = () => {
    localStorage.removeItem("token");
    delete api.defaults.headers.common["Authorization"];
    setToken(null);
    setUser(null);
  };

  return (
    <AppContext.Provider value={{ api, token, user, loadingAuth, loginUser, logoutUser }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppContext must be used inside AppProvider");
  }
  return ctx;
}