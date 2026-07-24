"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createOrganization } from "@/lib/services/organizations";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/store/auth-store";
import { toast } from "sonner";

export function CreateOrgModal({ trigger }: { trigger: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();
  const setActiveOrgId = useAuthStore((s) => s.setActiveOrgId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const org = await createOrganization(name);
      toast.success(`${org.name} created — you're the admin`);
      setActiveOrgId(org.id);
      await queryClient.invalidateQueries({ queryKey: ["organizations", "my-orgs"] });
      setOpen(false);
      setName("");
      const slug = org.slug || org.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      window.location.href = `/organization/${slug}`;
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Could not create organization");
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
              Create organization
            </Dialog.Title>
            <Dialog.Close className="text-slate-400 hover:text-white">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Organization name
              </label>
              <Input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Blake & Partners LLP"
                autoFocus
              />
            </div>
            <p className="text-xs text-slate-500">
              You'll automatically be granted the admin role for this organization.
            </p>
            <Button type="submit" loading={loading} className="w-full">
              Create organization
            </Button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
