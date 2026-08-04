import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { authApi } from "@/api/auth.api";
import { tokenStorage } from "@/api/axios";
import { decodeToken, isTokenExpired, type DecodedAdminToken } from "@/utils/jwt";
import { trackAnalyticsEvent } from "@/analytics/ga";

interface AuthContextValue {
  admin: DecodedAdminToken | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const readAdminFromStorage = (): DecodedAdminToken | null => {
  const token = tokenStorage.get();
  if (!token || isTokenExpired(token)) {
    tokenStorage.clear();
    return null;
  }
  return decodeToken(token);
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [admin, setAdmin] = useState<DecodedAdminToken | null>(readAdminFromStorage);

  const login = async (email: string, password: string) => {
    const res = await authApi.login({ email, password });
    tokenStorage.set(res.token);
    const decoded = decodeToken(res.token);
    setAdmin(decoded);
    trackAnalyticsEvent("login", {
      method: "password",
      role: decoded?.role,
    });
  };

  const logout = () => {
    trackAnalyticsEvent("logout", { page_path: window.location.pathname });
    tokenStorage.clear();
    setAdmin(null);
  };

  const value = useMemo(
    () => ({ admin, isAuthenticated: !!admin, login, logout }),
    [admin]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
