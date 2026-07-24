"use client";

import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { motion } from "framer-motion";
import { MoreVertical, Eye, MessageSquare, Download, Trash2, Inbox, Loader2 } from "lucide-react";
import { deleteContract, exportRedline, getContracts } from "@/lib/services/contracts";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { RiskGauge } from "@/components/ui/risk-gauge";
import { RoleGate } from "@/components/auth/role-gate";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import type { Contract } from "@/types";
import { useAuthStore } from "@/store/auth-store";

function hasProcessing(contracts: Contract[]) {
  return contracts.some((c) => c.status === "processing");
}

function riskGlow(score: number) {
  if (score >= 70) return "hover:shadow-[inset_3px_0_0_0] hover:shadow-risk-critical";
  if (score >= 40) return "hover:shadow-[inset_3px_0_0_0] hover:shadow-amber-400";
  return "hover:shadow-[inset_3px_0_0_0] hover:shadow-emerald-accent";
}

export function ContractsTable() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const activeOrgId = useAuthStore((s) => s.activeOrgId);

  const { data: contracts = [], isLoading } = useQuery({
    queryKey: ["contracts", activeOrgId],
    queryFn: () => getContracts(activeOrgId ?? undefined),
    enabled: !!activeOrgId,
    refetchInterval: (query) => (hasProcessing(query.state.data ?? []) ? 4000 : false),
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
    const es = new EventSource(`${apiUrl}/legallens/events`);

    es.onmessage = (evt) => {
      try {
        const payload = JSON.parse(evt.data);
        if (payload?.type === "CONTRACT_STATUS_UPDATED") {
          toast.success("Contract processing updated!");
          queryClient.invalidateQueries({ queryKey: ["contracts"] });
        }
      } catch (err) {}
    };

    return () => {
      es.close();
    };
  }, [queryClient]);

  async function handleDelete(id: string) {
    try {
      await deleteContract(id);
      toast.success("Contract deleted");
      queryClient.invalidateQueries({ queryKey: ["contracts"] });
    } catch {
      toast.error("Could not delete contract");
    }
  }

  async function handleExport(id: string, name: string) {
    try {
      const blob = await exportRedline(id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${name.replace(/\.[^/.]+$/, "")}-redline.docx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Export failed");
    }
  }

  if (isLoading) {
    return (
      <div className="glass-panel flex flex-col items-center justify-center gap-3 rounded-2xl p-14 text-center">
        <Loader2 className="h-5 w-5 animate-spin text-violet-glow" />
        <p className="text-sm text-slate-500">Loading contracts…</p>
      </div>
    );
  }

  if (contracts.length === 0) {
    return (
      <div className="glass-panel flex flex-col items-center justify-center gap-3 rounded-2xl p-14 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5">
          <Inbox className="h-5 w-5 text-slate-500" />
        </div>
        <p className="text-sm font-medium text-slate-300">No contracts yet</p>
        <p className="max-w-xs text-sm text-slate-500">
          Upload a PDF or DOCX above and it'll show up here as soon as analysis kicks off.
        </p>
      </div>
    );
  }

  return (
    <div className="glass-panel overflow-hidden rounded-2xl">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-slate-500">
            <th className="px-5 py-3.5 font-medium">Contract</th>
            <th className="px-5 py-3.5 font-medium">Owner</th>
            <th className="px-5 py-3.5 font-medium">Uploaded</th>
            <th className="px-5 py-3.5 font-medium">Risk</th>
            <th className="px-5 py-3.5 font-medium">Status</th>
            <th className="px-5 py-3.5 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {contracts.map((c, i) => (
            <motion.tr
              key={c.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: i * 0.03 }}
              className={`cursor-pointer border-b border-white/5 transition-shadow last:border-0 hover:bg-white/5 ${riskGlow(
                c.riskScore || 0
              )}`}
              onClick={() => router.push(`/contracts/${c.id}`)}
            >
              <td className="px-5 py-4">
                <p className="font-medium text-slate-100">
                  {c.fileName || c.name || "Untitled Contract"}
                </p>
                <p className="text-xs uppercase text-slate-500">
                  {(c.mimeType || c.fileFormat || "pdf").replace("application/", "")}
                </p>
              </td>
              <td className="px-5 py-4 text-slate-300 font-medium">
                {c.ownerName ||
                  (c as any).owner_name ||
                  c.ownerEmail ||
                  (c as any).owner_email ||
                  ((c as any).ownerId ? (c as any).ownerId.slice(0, 8) : "Owner")}
              </td>
              <td className="px-5 py-4 text-slate-400">
                {formatDate((c as any).createdAt || c.uploadDate)}
              </td>
              <td className="px-5 py-4">
                <RiskGauge
                  score={
                    c.riskScore ||
                    (c as any).risk_score ||
                    (c as any).metadata?.risk_score ||
                    (c as any).metadata?.riskScore ||
                    0
                  }
                  size={40}
                />
              </td>
              <td className="px-5 py-4">
                <StatusBadge status={c.status} />
              </td>
              <td className="px-5 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger asChild>
                    <button className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white">
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Portal>
                    <DropdownMenu.Content
                      align="end"
                      className="glass-panel-strong z-30 w-52 rounded-xl p-1.5 shadow-glow"
                    >
                      <DropdownMenu.Item
                        onSelect={() => router.push(`/contracts/${c.id}`)}
                        className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-200 outline-none hover:bg-white/10"
                      >
                        <Eye className="h-4 w-4" /> View clauses
                      </DropdownMenu.Item>
                      <RoleGate allow={["admin", "lawyer"]}>
                        <DropdownMenu.Item
                          onSelect={() => router.push(`/contracts/${c.id}/qa`)}
                          className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-200 outline-none hover:bg-white/10"
                        >
                          <MessageSquare className="h-4 w-4" /> Run Q&A
                        </DropdownMenu.Item>
                      </RoleGate>
                      <RoleGate allow={["admin", "lawyer", "client"]}>
                        <DropdownMenu.Item
                          onSelect={() => handleExport(c.id, c.fileName || c.name || "contract")}
                          className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-200 outline-none hover:bg-white/10"
                        >
                          <Download className="h-4 w-4" /> Export redline
                        </DropdownMenu.Item>
                      </RoleGate>
                      <RoleGate allow={["admin"]}>
                        <div className="my-1 h-px bg-white/10" />
                        <DropdownMenu.Item
                          onSelect={() => handleDelete(c.id)}
                          className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-risk-critical outline-none hover:bg-risk-critical/10"
                        >
                          <Trash2 className="h-4 w-4" /> Delete contract
                        </DropdownMenu.Item>
                      </RoleGate>
                    </DropdownMenu.Content>
                  </DropdownMenu.Portal>
                </DropdownMenu.Root>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}