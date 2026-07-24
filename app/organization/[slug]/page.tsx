"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  Users,
  Link2,
  Shield,
  Pencil,
  Trash2,
  UserPlus,
  UserMinus,
  Copy,
  Check,
  Clock,
  Crown,
  Loader2,
} from "lucide-react";
import * as Select from "@radix-ui/react-select";
import { ChevronDown } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  getMyOrganizations,
  getOrgMembers,
  renameOrganization,
  deleteOrganization,
  changeMemberRole,
  removeMember,
  generateInviteLink,
  getActiveInvites,
  inviteMember,
} from "@/lib/services/organizations";
import { useAuthStore } from "@/store/auth-store";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import { useRouter, useParams } from "next/navigation";
import type { Role, OrganizationMember } from "@/types";
import { RoleGate, useActiveOrgRole } from "@/components/auth/role-gate";

// ── Tab definition ────────────────────────────────────────────────────────────
const TABS = [
  { id: "overview", label: "Overview", icon: Building2 },
  { id: "members", label: "Members", icon: Users },
  { id: "invites", label: "Invite Member", icon: UserPlus },
  { id: "roles", label: "Roles & Permissions", icon: Shield },
] as const;

type TabId = (typeof TABS)[number]["id"];

// ── Role config ───────────────────────────────────────────────────────────────
const ROLES: { value: Role; label: string; description: string; color: string }[] = [
  { value: "legallens_admin", label: "Admin", description: "Full access — manage org, members, contracts", color: "text-violet-glow" },
  { value: "legallens_lawyer", label: "Lawyer", description: "Upload, review, and annotate contracts", color: "text-emerald-accent" },
  { value: "legallens_client", label: "Client", description: "View contracts and redlines", color: "text-cyan-400" },
  { value: "legallens_guest", label: "Guest", description: "Read-only access to shared items", color: "text-slate-400" },
];

function roleName(role: string) {
  return ROLES.find((r) => r.value === role)?.label || role.replace("legallens_", "");
}

// ═════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═════════════════════════════════════════════════════════════════════════════

export default function OrganizationDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const activeOrgId = useAuthStore((s) => s.activeOrgId);
  const setActiveOrgId = useAuthStore((s) => s.setActiveOrgId);
  const [tab, setTab] = useState<TabId>("overview");
  const currentRole = useActiveOrgRole();
  const isAdmin = currentRole === "legallens_admin";

  const availableTabs = TABS.filter((t) => {
    if (t.id === "invites") return isAdmin;
    return true;
  });

  const { data: orgs = [], isLoading } = useQuery({
    queryKey: ["organizations", "my-orgs"],
    queryFn: getMyOrganizations,
  });

  const slugParam = (params.slug as string) || "";
  const activeOrg =
    orgs.find(
      (o) =>
        o.id === activeOrgId ||
        o.slug === slugParam ||
        o.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") === slugParam
    ) ?? orgs[0];

  if (isLoading) {
    return (
      <AppShell title="Organization">
        <div className="flex items-center justify-center py-32">
          <Loader2 className="h-8 w-8 animate-spin text-violet-glow" />
        </div>
      </AppShell>
    );
  }

  if (!activeOrg) {
    return (
      <AppShell title="Organization">
        <Card className="flex flex-col items-center gap-3 py-14 text-center">
          <Building2 className="h-10 w-10 text-slate-500" />
          <p className="text-slate-300">Organization not found.</p>
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell title={`Organization: ${activeOrg.name}`}>
      {/* ── Tab Bar ─────────────────────────────────────────────────── */}
      <div className="mb-6 flex gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
        {availableTabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
              tab === id
                ? "bg-violet-glow/15 text-violet-glow shadow-sm"
                : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* ── Tab Content ────────────────────────────────────────────── */}
      {tab === "overview" && (
        <OverviewTab
          org={activeOrg}
          onDeleted={() => {
            setActiveOrgId(null);
            queryClient.invalidateQueries({ queryKey: ["organizations", "my-orgs"] });
            router.push("/organization");
          }}
          onRenamed={() => {
            queryClient.invalidateQueries({ queryKey: ["organizations", "my-orgs"] });
          }}
        />
      )}
      {tab === "members" && <MembersTab orgId={activeOrg.id} />}
      {tab === "invites" && <InvitesTab orgId={activeOrg.id} />}
      {tab === "roles" && <RolesTab />}
    </AppShell>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// OVERVIEW TAB
// ═════════════════════════════════════════════════════════════════════════════

function OverviewTab({
  org,
  onDeleted,
  onRenamed,
}: {
  org: any;
  onDeleted: () => void;
  onRenamed: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [newName, setNewName] = useState(org.name);
  const [saving, setSaving] = useState(false);

  async function handleRename() {
    if (!newName.trim() || newName.trim() === org.name) {
      setEditing(false);
      return;
    }
    setSaving(true);
    try {
      await renameOrganization(org.id, newName.trim());
      toast.success("Organization renamed");
      setEditing(false);
      onRenamed();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Could not rename");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm(`Are you sure you want to delete "${org.name}"? This cannot be undone.`)) return;
    try {
      await deleteOrganization(org.id);
      toast.success("Organization deleted");
      onDeleted();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Could not delete organization");
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* General Info */}
      <Card>
        <h3 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-slate-400">
          General
        </h3>
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500">
              Organization Name
            </label>
            {editing ? (
              <div className="flex gap-2">
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  autoFocus
                  onKeyDown={(e) => e.key === "Enter" && handleRename()}
                />
                <Button size="sm" onClick={handleRename} loading={saving}>
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setEditing(false);
                    setNewName(org.name);
                  }}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <p className="text-lg font-semibold text-white">{org.name}</p>
                <RoleGate allow={["admin"]}>
                  <button
                    onClick={() => setEditing(true)}
                    className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-white/5 hover:text-slate-200"
                    title="Rename"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                </RoleGate>
              </div>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Created</label>
            <p className="text-sm text-slate-300">{formatDate(org.createdAt)}</p>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Your Role</label>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-glow/10 px-2.5 py-1 text-xs font-medium text-violet-glow">
              {roleName(org.role)}
            </span>
          </div>
        </div>
      </Card>

      {/* Danger Zone - Admin Only */}
      <RoleGate allow={["admin"]}>
        <Card className="border-risk-critical/20">
          <h3 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-risk-critical">
            Danger Zone
          </h3>
          <p className="mb-4 text-sm text-slate-400">
            Deleting this organization will permanently remove all members, contracts, and data
            associated with it. This action cannot be undone.
          </p>
          <Button
            variant="ghost"
            onClick={handleDelete}
            className="text-risk-critical hover:bg-risk-critical/10 hover:text-risk-critical"
          >
            <Trash2 className="h-4 w-4" /> Delete organization
          </Button>
        </Card>
      </RoleGate>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// MEMBERS TAB
// ═════════════════════════════════════════════════════════════════════════════

function MembersTab({ orgId }: { orgId: string }) {
  const queryClient = useQueryClient();

  const { data: members = [], isLoading } = useQuery({
    queryKey: ["organizations", orgId, "members"],
    queryFn: () => getOrgMembers(orgId),
  });

  async function handleRoleChange(memberId: string, newRole: Role) {
    try {
      await changeMemberRole(orgId, memberId, newRole);
      toast.success("Role updated");
      queryClient.invalidateQueries({ queryKey: ["organizations", orgId, "members"] });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Could not change role");
    }
  }

  async function handleRemove(memberId: string, name: string) {
    if (!confirm(`Remove "${name}" from this organization?`)) return;
    try {
      await removeMember(orgId, memberId);
      toast.success(`${name} removed`);
      queryClient.invalidateQueries({ queryKey: ["organizations", orgId, "members"] });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Could not remove member");
    }
  }

  if (isLoading) {
    return (
      <Card className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-violet-glow" />
      </Card>
    );
  }

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-400">
          Members ({members.length})
        </h3>
      </div>

      <div className="divide-y divide-white/5">
        {members.map((member: OrganizationMember) => (
          <div
            key={member.id}
            className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-glow/30 to-emerald-accent/30 text-xs font-semibold text-white">
                {(member.name || member.email)?.[0]?.toUpperCase() || "?"}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-slate-100">
                    {member.name || member.email}
                  </p>
                  {member.isOwner && (
                    <span className="flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-400">
                      <Crown className="h-3 w-3" /> Owner
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500">{member.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <RoleGate
                allow={["admin"]}
                fallback={
                  <span className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-400">
                    {roleName(member.role)}
                  </span>
                }
              >
                {/* Role selector */}
                <Select.Root
                  value={member.role}
                  onValueChange={(v) => handleRoleChange(member.id, v as Role)}
                  disabled={member.isOwner}
                >
                  <Select.Trigger
                    className={`flex h-8 items-center gap-2 rounded-lg border border-white/10 bg-slate-midnight/60 px-3 text-xs font-medium transition-colors ${
                      member.isOwner
                        ? "cursor-not-allowed opacity-50"
                        : "hover:border-white/20"
                    }`}
                  >
                    <Select.Value />
                    {!member.isOwner && <ChevronDown className="h-3 w-3 text-slate-500" />}
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Content className="glass-panel-strong z-50 overflow-hidden rounded-lg shadow-glow">
                      <Select.Viewport className="p-1">
                        {ROLES.map((r) => (
                          <Select.Item
                            key={r.value}
                            value={r.value}
                            className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-200 outline-none hover:bg-white/10"
                          >
                            <Select.ItemText>{r.label}</Select.ItemText>
                            <Select.ItemIndicator>
                              <Check className="h-3.5 w-3.5 text-violet-glow" />
                            </Select.ItemIndicator>
                          </Select.Item>
                        ))}
                      </Select.Viewport>
                    </Select.Content>
                  </Select.Portal>
                </Select.Root>

                {/* Remove button */}
                {!member.isOwner && (
                  <button
                    onClick={() => handleRemove(member.id, member.name || member.email)}
                    className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-risk-critical/10 hover:text-risk-critical"
                    title="Remove member"
                  >
                    <UserMinus className="h-4 w-4" />
                  </button>
                )}
              </RoleGate>
            </div>
          </div>
        ))}

        {members.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">No members yet.</p>
        )}
      </div>
    </Card>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// INVITES TAB
// ═════════════════════════════════════════════════════════════════════════════

function InvitesTab({ orgId }: { orgId: string }) {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("legallens_lawyer");
  const [sending, setSending] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const { data: invites = [], isLoading } = useQuery({
    queryKey: ["organizations", orgId, "invites"],
    queryFn: () => getActiveInvites(orgId),
  });

  async function handleSendEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSending(true);
    try {
      const res: any = await inviteMember(orgId, email.trim(), role);
      if (res?.token) {
        const link = `${window.location.origin}/organization/join/${res.token}`;
        try {
          await navigator.clipboard.writeText(link);
        } catch { /* ignore */ }
      }
      toast.success(`Invitation email sent to ${email.trim()}!`);
      queryClient.invalidateQueries({ queryKey: ["organizations", orgId, "invites"] });
      queryClient.invalidateQueries({ queryKey: ["organizations", orgId, "members"] });
      setEmail("");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Could not send invitation email");
    } finally {
      setSending(false);
    }
  }

  async function handleGenerate() {
    setGenerating(true);
    try {
      const result = await generateInviteLink(orgId, role);
      const link = `${window.location.origin}/organization/join/${result.token}`;
      await navigator.clipboard.writeText(link);
      toast.success("Invite link generated and copied to clipboard!");
      queryClient.invalidateQueries({ queryKey: ["organizations", orgId, "invites"] });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Could not generate invite");
    } finally {
      setGenerating(false);
    }
  }

  function copyLink(token: string) {
    const link = `${window.location.origin}/organization/join/${token}`;
    navigator.clipboard.writeText(link);
    setCopiedToken(token);
    toast.success("Link copied");
    setTimeout(() => setCopiedToken(null), 2000);
  }

  return (
    <div className="space-y-6">
      {/* Send Email Invitation */}
      <Card>
        <h3 className="mb-2 font-display text-sm font-semibold uppercase tracking-wider text-slate-200">
          Invite Member via Email
        </h3>
        <p className="mb-4 text-sm text-slate-400">
          Send an official email invitation to a colleague. When they click the link in their email,
          they will sign in or register and automatically join this organization.
        </p>
        <form onSubmit={handleSendEmail} className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="mb-1.5 block text-xs font-medium text-slate-400">User Email Address</label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="colleague@firm.com"
            />
          </div>
          <div className="w-full sm:w-48">
            <label className="mb-1.5 block text-xs font-medium text-slate-400">Assigned Role</label>
            <Select.Root value={role} onValueChange={(v) => setRole(v as Role)}>
              <Select.Trigger className="flex h-11 w-full items-center justify-between rounded-lg border border-white/10 bg-slate-midnight/60 px-3.5 text-sm text-slate-100">
                <Select.Value />
                <Select.Icon>
                  <ChevronDown className="h-4 w-4 text-slate-500" />
                </Select.Icon>
              </Select.Trigger>
              <Select.Portal>
                <Select.Content className="glass-panel-strong z-50 overflow-hidden rounded-lg shadow-glow">
                  <Select.Viewport className="p-1">
                    {ROLES.map((r) => (
                      <Select.Item
                        key={r.value}
                        value={r.value}
                        className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-200 outline-none hover:bg-white/10"
                      >
                        <Select.ItemText>{r.label}</Select.ItemText>
                        <Select.ItemIndicator>
                          <Check className="h-4 w-4 text-violet-glow" />
                        </Select.ItemIndicator>
                      </Select.Item>
                    ))}
                  </Select.Viewport>
                </Select.Content>
              </Select.Portal>
            </Select.Root>
          </div>
          <Button type="submit" loading={sending} className="w-full sm:w-auto">
            Send Invitation Email
          </Button>
        </form>
      </Card>

      {/* Shareable Invite Links */}
      <Card>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-200">
              Shareable Invite Link
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Generate a shareable link to copy and paste directly into chat or messages.
            </p>
          </div>
          <Button onClick={handleGenerate} loading={generating} variant="outline" size="sm">
            <Link2 className="h-4 w-4" /> Generate & Copy Link
          </Button>
        </div>
      </Card>

      {/* Active invites */}
      <Card>
        <h3 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-slate-400">
          Active Invite Links
        </h3>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-violet-glow" />
          </div>
        ) : invites.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No active invites. Generate one above.
          </p>
        ) : (
          <div className="divide-y divide-white/5">
            {invites.map((inv: any) => (
              <div key={inv.id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-glow/10">
                    <Link2 className="h-4 w-4 text-violet-glow" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-200">
                      {roleName(inv.role)} invite
                    </p>
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <Clock className="h-3 w-3" />
                      Expires {formatDate(inv.expiresAt)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => copyLink(inv.token)}
                  className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/5"
                >
                  {copiedToken === inv.token ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-accent" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy link
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// ROLES TAB (RBAC overview)
// ═════════════════════════════════════════════════════════════════════════════

const PERMISSIONS_MATRIX = [
  { action: "Manage organization settings", admin: true, lawyer: false, client: false, guest: false },
  { action: "Invite & manage members", admin: true, lawyer: false, client: false, guest: false },
  { action: "Delete organization", admin: true, lawyer: false, client: false, guest: false },
  { action: "Upload contracts", admin: true, lawyer: true, client: false, guest: false },
  { action: "Analyze & review contracts", admin: true, lawyer: true, client: false, guest: false },
  { action: "View contract redlines", admin: true, lawyer: true, client: true, guest: false },
  { action: "Use Matter Intelligence", admin: true, lawyer: true, client: false, guest: false },
  { action: "View shared contracts", admin: true, lawyer: true, client: true, guest: true },
];

function RolesTab() {
  return (
    <Card>
      <h3 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-slate-400">
        Role Permissions Matrix
      </h3>
      <p className="mb-6 text-sm text-slate-400">
        Each role inherits specific permissions. Admins have full control; guests have read-only
        access to shared items.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10">
              <th className="pb-3 pr-6 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                Permission
              </th>
              {ROLES.map((r) => (
                <th
                  key={r.value}
                  className={`pb-3 text-center text-xs font-semibold uppercase tracking-wider ${r.color}`}
                >
                  {r.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PERMISSIONS_MATRIX.map((row, i) => (
              <tr key={i} className="border-b border-white/5 last:border-0">
                <td className="py-3 pr-6 text-slate-300">{row.action}</td>
                <td className="py-3 text-center">
                  {row.admin ? (
                    <Check className="mx-auto h-4 w-4 text-violet-glow" />
                  ) : (
                    <span className="text-slate-600">—</span>
                  )}
                </td>
                <td className="py-3 text-center">
                  {row.lawyer ? (
                    <Check className="mx-auto h-4 w-4 text-emerald-accent" />
                  ) : (
                    <span className="text-slate-600">—</span>
                  )}
                </td>
                <td className="py-3 text-center">
                  {row.client ? (
                    <Check className="mx-auto h-4 w-4 text-cyan-400" />
                  ) : (
                    <span className="text-slate-600">—</span>
                  )}
                </td>
                <td className="py-3 text-center">
                  {row.guest ? (
                    <Check className="mx-auto h-4 w-4 text-slate-400" />
                  ) : (
                    <span className="text-slate-600">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Role descriptions */}
      <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-2">
        {ROLES.map((r) => (
          <div
            key={r.value}
            className="rounded-xl border border-white/5 bg-white/[0.02] p-4"
          >
            <div className="flex items-center gap-2">
              <Shield className={`h-4 w-4 ${r.color}`} />
              <h4 className={`text-sm font-semibold ${r.color}`}>{r.label}</h4>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">{r.description}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
