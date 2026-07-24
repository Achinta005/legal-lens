"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Building2, Trash2, LogOut, ScanSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CreateOrgModal } from "@/components/organization/create-org-modal";
import { getMyOrganizations, deleteOrganization } from "@/lib/services/organizations";
import { useAuthStore } from "@/store/auth-store";
import { logout as logoutApi } from "@/lib/services/auth";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";

export default function OrganizationSelectionPage() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setActiveOrgId = useAuthStore((s) => s.setActiveOrgId);
  const logoutStore = useAuthStore((s) => s.logout);

  const { data: orgs = [], isLoading } = useQuery({
    queryKey: ["organizations", "my-orgs"],
    queryFn: getMyOrganizations,
  });

  async function handleLogout() {
    try {
      await logoutApi();
    } finally {
      logoutStore();
      router.push("/auth/login");
    }
  }

  async function handleDeleteOrg(e: React.MouseEvent, orgId: string, orgName: string) {
    e.stopPropagation();
    if (!confirm(`Are you sure you want to delete organization "${orgName}"?`)) return;
    try {
      await deleteOrganization(orgId);
      toast.success(`Organization "${orgName}" deleted`);
      queryClient.invalidateQueries({ queryKey: ["organizations", "my-orgs"] });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Could not delete organization");
    }
  }

  function handleSelectOrg(org: any) {
    setActiveOrgId(org.id);
    const slug = org.slug || org.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    router.push(`/organization/${slug}`);
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-deep text-slate-100">
      {/* Top Header without sidebar or nav items */}
      <header className="flex items-center justify-between border-b border-white/10 px-8 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-glow to-emerald-accent shadow-glow">
            <ScanSearch className="h-5 w-5 text-white" />
          </div>
          <span className="font-display text-xl font-semibold text-white">LegalLens</span>
        </div>
        <div className="flex items-center gap-4">
          {user && (
            <span className="text-xs text-slate-400">
              Logged in as <strong className="text-slate-200">{user.fullName || user.name || user.email}</strong>
            </span>
          )}
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-slate-400 hover:text-risk-critical">
            <LogOut className="h-4 w-4" /> Log out
          </Button>
        </div>
      </header>

      {/* Main Selection Area */}
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-6 py-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">Select an Organization</h1>
            <p className="mt-1 text-sm text-slate-400">Choose an organization to access its contracts and workspace.</p>
          </div>
          <CreateOrgModal
            trigger={
              <Button>
                <Plus className="h-4 w-4" /> Create organization
              </Button>
            }
          />
        </div>

        {isLoading ? (
          <div className="glass-panel flex items-center justify-center rounded-2xl p-12 text-sm text-slate-500">
            Loading your organizations…
          </div>
        ) : orgs.length === 0 ? (
          <Card className="flex flex-col items-center gap-4 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-slate-400">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-base font-medium text-slate-200">No organizations found</p>
              <p className="text-xs text-slate-500">Create your first organization to get started with LegalLens.</p>
            </div>
            <CreateOrgModal
              trigger={
                <Button className="mt-2">
                  <Plus className="h-4 w-4" /> Create your first organization
                </Button>
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {orgs.map((org) => (
              <div
                key={org.id}
                onClick={() => handleSelectOrg(org)}
                className="glass-panel group relative flex cursor-pointer flex-col justify-between rounded-2xl p-5 transition-all duration-200 hover:-translate-y-1 hover:border-violet-glow/50 hover:shadow-glow"
              >
                <div className="mb-4 flex items-start justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-glow/20 to-emerald-accent/20 text-violet-glow group-hover:from-violet-glow group-hover:to-emerald-accent group-hover:text-white transition-all">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <button
                    title="Delete organization"
                    onClick={(e) => handleDeleteOrg(e, org.id, org.name)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-risk-critical/15 hover:text-risk-critical transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-white group-hover:text-violet-glow transition-colors">
                    {org.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {org.memberCount || 1} member · Role: <span className="capitalize text-slate-300">{org.role?.replace("legallens_", "") || "admin"}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
