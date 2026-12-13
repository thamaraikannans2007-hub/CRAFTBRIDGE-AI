import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useAuth } from "../../context/AuthContext";
import type { AccountRole } from "../../types/models";

export function RoleRoute({ role, children }: { role: AccountRole; children: ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div role="status" aria-label="Checking account" className="flex min-h-screen items-center justify-center bg-surface text-sm text-on-surface-variant">Checking your account…</div>;
  }
  if (!user) return <Navigate to="/" replace />;
  if (user.role !== role) return <Navigate to={user.role === "artisan" ? "/artisan/home" : "/marketplace"} replace />;
  return children;
}
