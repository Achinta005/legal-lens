import { cn } from "@/lib/utils";
import type { ContractStatus } from "@/types";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";

const CONFIG: Record<string, { label: string; className: string }> = {
  processing: { label: "Processing", className: "bg-gold-risk/15 text-gold-risk" },
  completed: { label: "Completed", className: "bg-emerald-accent/15 text-emerald-accent" },
  done: { label: "Completed", className: "bg-emerald-accent/15 text-emerald-accent" },
  failed: { label: "Failed", className: "bg-risk-critical/15 text-risk-critical" },
  error: { label: "Failed", className: "bg-risk-critical/15 text-risk-critical" },
};

export function StatusBadge({ status }: { status: ContractStatus | string }) {
  const normStatus = (status || "processing").toLowerCase();
  const { label, className } = CONFIG[normStatus] || {
    label: normStatus,
    className: "bg-slate-700 text-slate-300",
  };
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium", className)}>
      {normStatus === "processing" && <Loader2 className="h-3 w-3 animate-spin" />}
      {(normStatus === "completed" || normStatus === "done") && <CheckCircle2 className="h-3 w-3" />}
      {(normStatus === "failed" || normStatus === "error") && <XCircle className="h-3 w-3" />}
      {label}
    </span>
  );
}
