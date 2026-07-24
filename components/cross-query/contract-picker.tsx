"use client";

import { useQuery } from "@tanstack/react-query";
import { Check, FileText } from "lucide-react";
import { getContracts } from "@/lib/services/contracts";
import { useAuthStore } from "@/store/auth-store";
import { cn } from "@/lib/utils";

export function ContractPicker({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const activeOrgId = useAuthStore((s) => s.activeOrgId);

  const { data: contracts = [], isLoading } = useQuery({
    queryKey: ["contracts", activeOrgId],
    queryFn: () => getContracts(activeOrgId ?? undefined),
    enabled: !!activeOrgId,
  });

  function toggle(id: string) {
    onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  }

  if (isLoading) {
    return (
      <div className="glass-panel flex h-32 items-center justify-center rounded-2xl">
        <p className="text-sm text-slate-500">Loading contracts…</p>
      </div>
    );
  }

  if (contracts.length === 0) {
    return (
      <div className="glass-panel flex flex-col items-center justify-center rounded-2xl py-10 text-center">
        <FileText className="mb-2 h-8 w-8 text-slate-600" />
        <p className="text-sm font-medium text-slate-300">No contracts in this organization</p>
        <p className="mt-1 text-xs text-slate-500">Upload or import contracts to this workspace to query across them.</p>
      </div>
    );
  }

  return (
    <div className="glass-panel max-h-80 overflow-y-auto rounded-2xl p-2">
      {contracts.map((c) => {
        const isSelected = selected.includes(c.id);
        return (
          <button
            key={c.id}
            onClick={() => toggle(c.id)}
            className={cn(
              "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition-colors",
              isSelected ? "bg-violet-glow/15 text-violet-glow" : "text-slate-300 hover:bg-white/5"
            )}
          >
            <span className="truncate">{c.fileName || c.name || `Contract ${c.id.slice(0, 8)}`}</span>
            <div
              className={cn(
                "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                isSelected ? "border-violet-glow bg-violet-glow" : "border-white/20"
              )}
            >
              {isSelected && <Check className="h-3 w-3 text-white" />}
            </div>
          </button>
        );
      })}
    </div>
  );
}
