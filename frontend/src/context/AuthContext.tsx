import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import axios from "axios";
import { apiClient, authTokenStorage } from "../services/apiClient";
import type { AccountRole, AccountUser, LoginResponse, ReviewerDemoRole } from "../types/models";
import { loginAsReviewerDemo } from "../services/reviewerDemoService";

interface AuthContextValue {
  user: AccountUser | null;
  isLoading: boolean;
  login: (email: string, password: string, expectedRole: AccountRole) => Promise<void>;
  loginReviewerDemo: (demoRole: ReviewerDemoRole) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AccountUser | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as Record<string, unknown> | undefined;
    const fieldMessage = data ? Object.values(data).flat().find((value) => typeof value === "string") : undefined;
    return (typeof data?.detail === "string" && data.detail)
      || (typeof data?.message === "string" && data.message)
      || (typeof data?.error === "string" && data.error)
      || (typeof fieldMessage === "string" && fieldMessage)
      || "Unable to connect to CraftBridge. Please try again.";
  }
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AccountUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    if (!authTokenStorage.hasAccess()) {
      setUser(null);
      return null;
    }
    const response = await apiClient.get<AccountUser>("/accounts/me/");
    setUser(response.data);
    return response.data;
  }, []);

  useEffect(() => {
    let active = true;
    const loadUser = async () => {
      try {
        if (authTokenStorage.hasAccess()) {
          const response = await apiClient.get<AccountUser>("/accounts/me/");
          if (active) setUser(response.data);
        }
      } catch {
        if (active) {
          authTokenStorage.clear();
          setUser(null);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void loadUser();
    return () => { active = false; };
  }, []);

  const login = useCallback(async (email: string, password: string, expectedRole: AccountRole) => {
    const response = await apiClient.post<LoginResponse>("/accounts/login/", { email, password });
    if (response.data.user.role !== expectedRole) {
      authTokenStorage.clear();
      setUser(null);
      throw new Error(`This account is registered as a ${response.data.user.role === "artisan" ? "artisan" : "buyer"}. Use the matching sign-in option.`);
    }
    authTokenStorage.save(response.data.access, response.data.refresh);
    setUser(response.data.user);
  }, []);

  const loginReviewerDemo = useCallback(async (demoRole: ReviewerDemoRole) => {
    const result = await loginAsReviewerDemo(demoRole);
    authTokenStorage.save(result.access, result.refresh);
    setUser(result.user);
  }, []);

  const logout = useCallback(async () => {
    const refresh = authTokenStorage.getRefresh();
    try {
      if (refresh) await apiClient.post("/accounts/logout/", { refresh });
    } finally {
      authTokenStorage.clear();
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, loginReviewerDemo, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
