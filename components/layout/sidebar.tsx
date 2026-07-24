"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  GitCompareArrows,
  ScanSearch,
  Settings,
  LogOut,
  Home,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { useQuery } from "@tanstack/react-query";
import { getMyOrganizations } from "@/lib/services/organizations";
import { logout as logoutApi } from "@/lib/services/auth";

export function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const activeOrgId = useAuthStore((s) => s.activeOrgId);
  const logoutStore = useAuthStore((s) => s.logout);
  const router = useRouter();

  const { data: orgs = [] } = useQuery({
    queryKey: ["organizations", "my-orgs"],
    queryFn: getMyOrganizations,
  });

  const activeOrg = orgs.find((o) => o.id === activeOrgId) ?? (orgs.length > 0 ? orgs[0] : null);
  const userRoleInOrg =
    activeOrg?.role || (typeof user?.role === "string" ? user.role : user?.roles?.[0]) || "guest";
  const roleClean = String(userRoleInOrg).toLowerCase().replace("legallens_", "");
  const canUseMatterIntel = roleClean === "admin" || roleClean === "lawyer";

  const activeOrgSlug = activeOrg
    ? activeOrg.slug || activeOrg.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")
    : "";

  const navItems = activeOrg
    ? [
        { href: "/dashboard", label: "Contracts", icon: LayoutDashboard },
        ...(canUseMatterIntel
          ? [{ href: "/cross-query", label: "Matter Intelligence", icon: GitCompareArrows }]
          : []),
        { href: `/organization/${activeOrgSlug}`, label: "Organization", icon: Building2 },
      ]
    : [{ href: "/organization", label: "Organization", icon: Building2 }];

  async function handleLogout() {
    try {
      await logoutApi();
    } finally {
      logoutStore();
      router.push("/auth/login");
    }
  }

  return (
    <aside className="glass-panel flex h-screen w-64 flex-col border-r border-white/10 px-4 py-6">
      <div className="mb-6 flex items-center gap-2.5 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-glow to-emerald-accent shadow-glow">
          <ScanSearch className="h-5 w-5 text-white" />
        </div>
        <span className="font-display text-lg font-semibold tracking-tight text-white">
          LegalLens
        </span>
      </div>

      {activeOrg && (
        <button
          onClick={() => router.push("/organization")}
          className="mb-3 flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-left transition-colors hover:bg-white/[0.06]"
        >
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-slate-200">{activeOrg.name}</p>
            <p className="text-[10px] uppercase tracking-wide text-slate-500">Active workspace</p>
          </div>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" />
        </button>
      )}

      <Link
        href="/organization"
        className="mb-4 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition-colors hover:bg-white/5 hover:text-slate-200"
      >
        <Home className="h-4 w-4" />
        Back to Home
      </Link>

      <nav className="flex flex-1 flex-col gap-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname?.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-violet-glow/15 text-violet-glow"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
              )}
            >
              {active && (
                <span className="absolute -left-4 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-violet-glow" />
              )}
              <Icon className="h-4.5 w-4.5" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-1 border-t border-white/10 pt-4">
        <Link
          href="/organization/settings"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-slate-100"
        >
          <Settings className="h-4.5 w-4.5" />
          Settings
        </Link>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-risk-critical"
        >
          <LogOut className="h-4.5 w-4.5" />
          Log out
        </button>
        {user && (
          <div className="mt-3 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-glow to-emerald-accent text-xs font-semibold text-white">
              {(user.fullName || user.name || user.email || "U")[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-slate-200">
                {user.fullName || user.name || user.email}
              </p>
              <p className="truncate text-[11px] text-slate-500">
                {userRoleInOrg.replace("legallens_", "")} {activeOrg ? `· ${activeOrg.name}` : "· No org"}
              </p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}