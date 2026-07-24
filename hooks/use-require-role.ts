"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import type { Role } from "@/types";

/**
 * Restricts a page to the given roles. Redirects to /dashboard if the
 * logged-in user's role isn't in the allow-list, or to /auth/login if
 * unauthenticated. Renders nothing while the auth store is still hydrating.
 */
export function useRequireRole(allowed: Role[]) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const activeRole = (user?.role || user?.roles?.[0] || "") as Role;
  const userRoles = user?.roles || (activeRole ? [activeRole] : []);
  const hasAccess = userRoles.some((r) => allowed.includes(r as Role));

  useEffect(() => {
    if (user === null) {
      router.replace("/auth/login");
      return;
    }
    if (!hasAccess) {
      router.replace("/dashboard");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, hasAccess]);

  return user && hasAccess ? user : null;
}
