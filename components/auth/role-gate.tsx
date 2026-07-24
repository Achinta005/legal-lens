"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store/auth-store";
import { getMyOrganizations } from "@/lib/services/organizations";
import type { Role } from "@/types";

export function useActiveOrgRole(): Role {
  const activeOrgId = useAuthStore((s) => s.activeOrgId);
  const user = useAuthStore((s) => s.user);

  const { data: orgs = [] } = useQuery({
    queryKey: ["my-orgs"],
    queryFn: getMyOrganizations,
    enabled: typeof window !== "undefined",
  });

  const activeOrg = orgs.find((o) => o.id === activeOrgId);
  const rawRole = activeOrg?.role || user?.role || "legallens_guest";
  const roleStr = String(rawRole).toLowerCase();

  if (roleStr.endsWith("admin")) return "legallens_admin";
  if (roleStr.endsWith("lawyer")) return "legallens_lawyer";
  if (roleStr.endsWith("client")) return "legallens_client";
  return "legallens_guest";
}

export function RoleGate({
  allow,
  children,
  fallback = null,
}: {
  allow: (Role | "admin" | "lawyer" | "client" | "guest")[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const currentRole = useActiveOrgRole();

  const isAllowed = allow.some((r) => {
    const norm = r.startsWith("legallens_") ? r : `legallens_${r}`;
    return norm === currentRole;
  });

  if (!isAllowed) return <>{fallback}</>;
  return <>{children}</>;
}
