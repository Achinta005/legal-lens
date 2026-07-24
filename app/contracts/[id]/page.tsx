// app/contracts/[id]/page.tsx
"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { MessageSquare, Loader2, FileStack } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { DocumentViewer } from "@/components/contracts/document-viewer";
import { ClauseCard } from "@/components/contracts/clause-card";
import { RiskFilterPills } from "@/components/contracts/risk-filter-pills";
import { ExportToolbar } from "@/components/contracts/export-toolbar";
import { RiskGauge } from "@/components/ui/risk-gauge";
import { RoleGate } from "@/components/auth/role-gate";
import { getClauses, getContract } from "@/lib/services/contracts";
import { getCanonicalRisk } from "@/lib/utils";
import type { RiskLevel } from "@/types";

export default function ContractDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [filter, setFilter] = useState<RiskLevel | "all">("all");
  const [activePage, setActivePage] = useState(1);
  const [activeClauseId, setActiveClauseId] = useState<string | null>(null);

  const { data: contract } = useQuery({
    queryKey: ["contracts", params.id],
    queryFn: () => getContract(params.id),
  });

  const { data: clauses = [] } = useQuery({
    queryKey: ["clauses", params.id],
    queryFn: () => getClauses(params.id),
    staleTime: 0,
  });

  const clauseList = Array.isArray(clauses) ? clauses : [];

  const filteredClauses = useMemo(
    () =>
      filter === "all"
        ? clauseList
        : clauseList.filter((c) => getCanonicalRisk(c) === filter),
    [clauseList, filter]
  );

  const counts = useMemo(() => {
    const c = { critical: 0, high: 0, medium: 0, low: 0 };
    clauseList.forEach((cl) => {
      const lvl = getCanonicalRisk(cl);
      if (lvl in c) c[lvl as keyof typeof c]++;
    });
    return c;
  }, [clauseList]);

  const overallRiskScore = useMemo(() => {
    if (contract?.riskScore) return contract.riskScore;
    if ((contract as any)?.risk_score) return (contract as any).risk_score;
    if ((contract as any)?.metadata?.risk_score) return (contract as any).metadata.risk_score;
    const total = clauseList.length;
    if (total === 0) return 0;
    const score = ((counts.medium * 1 + counts.high * 3 + counts.critical * 5) / total) * 20;
    return Math.min(Math.max(Math.round(score), 0), 100);
  }, [contract, clauseList, counts]);

  if (!contract) {
    return (
      <AppShell title="Loading contract…">
        <div className="flex h-[60vh] flex-col items-center justify-center gap-3">
          <Loader2 className="h-5 w-5 animate-spin text-violet-glow" />
          <p className="text-sm text-slate-500">Fetching contract details…</p>
        </div>
      </AppShell>
    );
  }

  const title = contract?.fileName || contract?.name || "Contract Details";

  return (
    <AppShell
      title={title}
      subtitle={`${clauseList.length} clause${clauseList.length === 1 ? "" : "s"} identified · ${contract.pageCount || 1
        } page${(contract.pageCount || 1) === 1 ? "" : "s"}`}
      actions={
        <div className="flex items-center gap-2">
          <RoleGate allow={["admin", "lawyer"]}>
            <Button variant="secondary" size="sm" onClick={() => router.push(`/contracts/${params.id}/qa`)}>
              <MessageSquare className="h-4 w-4" /> Q&A
            </Button>
          </RoleGate>
          <ExportToolbar contractId={params.id} contractName={title} />
        </div>
      }
    >
      {/* summary strip */}
      <div className="mb-6 flex items-center gap-4 overflow-x-auto">
        <div className="glass-panel flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3">
          <RiskGauge score={overallRiskScore} size={36} />
          <div>
            <p className="text-xs text-slate-500">Overall risk</p>
            <p className="font-display text-sm font-semibold text-white">{overallRiskScore} / 100</p>
          </div>
        </div>
        {(
          [
            ["critical", "Critical", "text-risk-critical"],
            ["high", "High", "text-amber-400"],
            ["medium", "Medium", "text-violet-glow"],
            ["low", "Low", "text-emerald-accent"],
          ] as const
        ).map(([key, label, tone]) => (
          <button
            key={key}
            onClick={() => setFilter(filter === key ? "all" : key)}
            className={`glass-panel flex shrink-0 items-center gap-2 rounded-2xl px-4 py-3 transition-colors ${filter === key ? "border border-violet-glow/40 bg-violet-glow/5" : "hover:bg-white/5"
              }`}
          >
            <span className={`font-display text-lg font-semibold tabular-nums ${tone}`}>{counts[key]}</span>
            <span className="text-xs text-slate-500">{label}</span>
          </button>
        ))}
      </div>

      <div className="grid h-[calc(100vh-220px)] grid-cols-1 gap-6 lg:grid-cols-2">
        <DocumentViewer
          contract={contract}
          clauses={clauseList}
          activePage={activePage}
          onPageChange={setActivePage}
          activeClauseId={activeClauseId}
        />

        <div className="flex h-full flex-col gap-4 overflow-hidden">
          <div className="flex items-center justify-between gap-2">
            <RiskFilterPills
              value={filter}
              onChange={(v) => setFilter(filter === v ? "all" : v)}
            />
            <span className="flex shrink-0 items-center gap-1.5 text-xs text-slate-500">
              <FileStack className="h-3.5 w-3.5" />
              {filteredClauses.length} shown
            </span>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto pr-1">
            {filteredClauses.map((clause, i) => (
              <motion.div
                key={`${filter}-${clause.id}-${i}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15 }}
              >
                <ClauseCard
                  clause={clause}
                  active={clause.id === activeClauseId}
                  onClick={() => {
                    setActiveClauseId(clause.id);
                    setActivePage(clause.pageNumber);
                  }}
                />
              </motion.div>
            ))}
            {filteredClauses.length === 0 && (
              <div className="flex flex-col items-center gap-1 py-14 text-center">
                <p className="text-sm font-medium text-slate-300">No clauses match this filter</p>
                <p className="text-xs text-slate-500">Try a different risk level, or clear the filter.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}