"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X, Key } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { joinViaInvite } from "@/lib/services/organizations";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function JoinOrgModal({ trigger }: { trigger: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    try {
      // The join code is the token part of the invite link
      const cleanToken = code.trim().split("/").pop() || "";
      await joinViaInvite(cleanToken);
      toast.success("Successfully joined the organization!");
      queryClient.invalidateQueries({ queryKey: ["organizations", "my-orgs"] });
      setOpen(false);
      setCode("");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Invalid or expired join code");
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
            <Dialog.Title className="font-display text-lg font-semibold text-white flex items-center gap-2">
              <Key className="h-5 w-5 text-violet-glow" /> Join Organization
            </Dialog.Title>
            <Dialog.Close className="text-slate-400 hover:text-white">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <p className="text-xs text-slate-400 mb-3">
                Paste the invite code or invite link provided by your organization administrator.
              </p>
              <Input
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter invite code or link"
                autoFocus
              />
            </div>
            <Button type="submit" loading={loading} className="w-full">
              Join Workspace
            </Button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
