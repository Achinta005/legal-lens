"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { FileStack, ShieldAlert, Clock, CheckCircle2 } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { AppShell } from "@/components/layout/app-shell";
import { UploadZone } from "@/components/dashboard/upload-zone";
import { ContractsTable } from "@/components/dashboard/contracts-table";
import { RoleGate } from "@/components/auth/role-gate";
import { getContracts } from "@/lib/services/contracts";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

function StatCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: any;
  label: string;
  value: string | number;
  tone: "violet" | "emerald" | "critical" | "neutral";
}) {
  const toneMap = {
    violet: "from-violet-glow/20 to-violet-glow/0 text-violet-glow",
    emerald: "from-emerald-accent/20 to-emerald-accent/0 text-emerald-accent",
    critical: "from-risk-critical/20 to-risk-critical/0 text-risk-critical",
    neutral: "from-white/10 to-white/0 text-slate-300",
  };
  return (
    <motion.div
      variants={item}
      className="glass-panel relative overflow-hidden rounded-2xl p-5"
    >
      <div
        className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br blur-2xl ${toneMap[tone]}`}
      />
      <div className="relative flex items-center gap-3">
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${toneMap[tone]}`}>
          <Icon className="h-4.5 w-4.5" />
        </div>
        <div>
          <p className="font-display text-2xl font-semibold tabular-nums text-white">{value}</p>
          <p className="text-xs text-slate-500">{label}</p>
        </div>
      </div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const activeOrgId = useAuthStore((s) => s.activeOrgId);

  useEffect(() => {
    if (!activeOrgId) router.replace("/organization");
  }, [activeOrgId, router]);

  const { data: contracts = [] } = useQuery({
    queryKey: ["contracts", activeOrgId],
    queryFn: () => getContracts(activeOrgId ?? undefined),
    enabled: !!activeOrgId,
  });

  const stats = useMemo(() => {
    const total = contracts.length;
    const highRisk = contracts.filter((c) => (c.riskScore ?? 0) >= 70).length;
    const processing = contracts.filter((c) => c.status === "processing").length;
    const reviewed = contracts.filter((c) => c.status === "reviewed" || c.status === "complete").length;
    return { total, highRisk, processing, reviewed };
  }, [contracts]);

  if (!activeOrgId) return null;

  return (
    <AppShell title="Contracts" subtitle="Every matter, scored and ready for review">
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={FileStack} label="Total contracts" value={stats.total} tone="violet" />
          <StatCard icon={ShieldAlert} label="High risk" value={stats.highRisk} tone="critical" />
          <StatCard icon={Clock} label="Processing" value={stats.processing} tone="neutral" />
          <StatCard icon={CheckCircle2} label="Reviewed" value={stats.reviewed} tone="emerald" />
        </div>

        <RoleGate allow={["admin", "lawyer"]}>
          <motion.div variants={item}>
            <UploadZone />
          </motion.div>
        </RoleGate>

        <motion.div variants={item}>
          <ContractsTable />
        </motion.div>
      </motion.div>
    </AppShell>
  );
}