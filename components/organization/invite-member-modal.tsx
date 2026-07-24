"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Select from "@radix-ui/react-select";
import { X, ChevronDown, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { inviteMember } from "@/lib/services/organizations";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Role } from "@/types";

const ROLES: { value: Role; label: string }[] = [
  { value: "legallens_lawyer", label: "Lawyer" },
  { value: "legallens_client", label: "Client" },
  { value: "legallens_guest", label: "Guest" },
];

export function InviteMemberModal({ orgId, trigger }: { orgId: string; trigger: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("legallens_lawyer");
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res: any = await inviteMember(orgId, email, role);
      if (res?.token) {
        const link = `${window.location.origin}/organization/join/${res.token}`;
        try {
          await navigator.clipboard.writeText(link);
          toast.success(`Invite link generated for ${email} & copied to clipboard!`);
        } catch {
          toast.success(`Invite created for ${email}! Code: ${res.token}`);
        }
      } else {
        toast.success(`Added ${email} to organization!`);
      }
      queryClient.invalidateQueries({ queryKey: ["organizations", orgId, "members"] });
      queryClient.invalidateQueries({ queryKey: ["organizations", orgId, "invites"] });
      setOpen(false);
      setEmail("");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Could not send invite");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" />
        <Dialog.Content className="glass-panel-strong fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl p-6 shadow-glow">
          <div className="mb-5 flex items-center justify-between">
            <Dialog.Title className="font-display text-lg font-semibold text-white">
              Invite member
            </Dialog.Title>
            <Dialog.Close className="text-slate-400 hover:text-white">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">Email</label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="colleague@lawfirm.com"
                autoFocus
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">Role</label>
              <Select.Root value={role} onValueChange={(v) => setRole(v as Role)}>
                <Select.Trigger className="flex h-11 w-full items-center justify-between rounded-lg border border-white/10 bg-slate-midnight/60 px-3.5 text-sm text-slate-100 focus-ring">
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
                          className="flex cursor-pointer items-center justify-between rounded-md px-3 py-2 text-sm text-slate-200 outline-none hover:bg-white/10"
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
            <Button type="submit" loading={loading} className="w-full">
              Send invite
            </Button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
