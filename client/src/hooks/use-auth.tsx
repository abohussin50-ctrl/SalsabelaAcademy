import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { PublicUser } from "@shared/schema";
import { apiRequest, queryClient, setCsrfToken } from "@/lib/queryClient";

type AuthContextValue = {
  user: PublicUser | null;
  loading: boolean;
  preview: boolean;
  login: (email: string, password: string) => Promise<string>;
  register: (input: Record<string, unknown>) => Promise<string>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState(false);

  async function refresh() {
    try {
      const response = await fetch("/api/auth/me", { credentials: "include", cache: "no-store" });
      if (!response.ok) {
        setUser(null);
        setCsrfToken("");
        return;
      }
      const data = await response.json();
      setUser(data.user);
      setPreview(Boolean(data.preview));
      setCsrfToken(data.csrfToken);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, []);

  async function login(email: string, password: string) {
    const response = await apiRequest("POST", "/api/auth/login", { email, password });
    const data = await response.json();
    setUser(data.user);
    setCsrfToken(data.csrfToken);
    setPreview(Boolean(data.preview));
    return data.next as string;
  }

  async function register(input: Record<string, unknown>) {
    const response = await apiRequest("POST", "/api/auth/register", input);
    const data = await response.json();
    setUser(data.user);
    setCsrfToken(data.csrfToken);
    return data.next as string;
  }

  async function logout() {
    await apiRequest("POST", "/api/auth/logout");
    setUser(null);
    setCsrfToken("");
    queryClient.clear();
  }

  const value = useMemo(() => ({ user, loading, preview, login, register, logout, refresh }), [user, loading, preview]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
