"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ChevronDown, Check, Plus } from "lucide-react";
import { getMyOrganizations } from "@/lib/services/organizations";
import { useAuthStore } from "@/store/auth-store";
import { cn } from "@/lib/utils";
import Link from "next/link";

export function OrgSwitcher() {
  const [open, setOpen] = useState(false);
  const activeOrgId = useAuthStore((s) => s.activeOrgId);
  const setActiveOrgId = useAuthStore((s) => s.setActiveOrgId);

  const { data: orgs = [] } = useQuery({
    queryKey: ["organizations", "my-orgs"],
    queryFn: getMyOrganizations,
  });

  const active = orgs.find((o) => o.id === activeOrgId) ?? orgs[0];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="glass-panel flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-white/5"
      >
        <span className="max-w-[160px] truncate font-medium">
          {active?.name ?? "Select organization"}
        </span>
        <ChevronDown className="h-4 w-4 text-slate-500" />
      </button>

      {open && (
        <div className="glass-panel-strong absolute right-0 top-full z-20 mt-2 w-64 rounded-xl p-2 shadow-glow">
          {orgs.map((org) => (
            <button
              key={org.id}
              onClick={() => {
                setActiveOrgId(org.id);
                setOpen(false);
              }}
              className={cn(
                "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-white/5",
                org.id === active?.id ? "text-violet-glow" : "text-slate-200"
              )}
            >
              <span className="truncate">{org.name}</span>
              {org.id === active?.id && <Check className="h-4 w-4" />}
            </button>
          ))}
          <div className="my-1 h-px bg-white/10" />
          <Link
            href="/organization"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-emerald-accent hover:bg-white/5"
          >
            <Plus className="h-4 w-4" />
            New organization
          </Link>
        </div>
      )}
    </div>
  );
}
