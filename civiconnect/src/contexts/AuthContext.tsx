import React, { createContext, useContext, useState, useEffect } from "react";
import { User } from "../types";
import { api } from "../utils/api";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: { name: string; email: string; passwordHash?: string; password?: string; phone?: string; city?: string; role: User["role"] }) => Promise<User>;
  logout: () => Promise<void>;
  updateProfile: (updatedData: Partial<User>) => Promise<User>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function checkAuth() {
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const currentUser = await api.get<User>("/auth/me");
        setUser(currentUser);
      } catch (err) {
        console.error("Session verification failed. Logging out.", err);
        localStorage.removeItem("token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    checkAuth();
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    setLoading(true);
    try {
      const { user: loggedInUser, token } = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", token);
      setUser(loggedInUser);
      return loggedInUser;
    } catch (err) {
      setUser(null);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload: any): Promise<User> => {
    setLoading(true);
    try {
      const { user: registeredUser, token } = await api.post("/auth/register", payload);
      localStorage.setItem("token", token);
      setUser(registeredUser);
      return registeredUser;
    } catch (err) {
      setUser(null);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await api.post("/auth/logout").catch(() => {});
    } finally {
      localStorage.removeItem("token");
      setUser(null);
      setLoading(false);
    }
  };

  const updateProfile = async (updatedData: Partial<User>): Promise<User> => {
    if (!user) throw new Error("No user is logged in");
    const updatedUser = await api.put<User>(`/users/${user.id}`, updatedData);
    setUser(updatedUser);
    return updatedUser;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
