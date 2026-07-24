import { cn } from "@/lib/utils";
import type { RiskLevel } from "@/types";
import { AlertTriangle, AlertOctagon, AlertCircle, CheckCircle2 } from "lucide-react";

const CONFIG: Record<
  RiskLevel,
  { label: string; className: string; Icon: typeof AlertTriangle }
> = {
  critical: {
    label: "Critical",
    className: "bg-risk-critical/15 text-risk-critical border-risk-critical/30",
    Icon: AlertOctagon,
  },
  high: {
    label: "High",
    className: "bg-risk-high/15 text-risk-high border-risk-high/30",
    Icon: AlertTriangle,
  },
  medium: {
    label: "Medium",
    className: "bg-risk-medium/15 text-risk-medium border-risk-medium/30",
    Icon: AlertCircle,
  },
  low: {
    label: "Low",
    className: "bg-risk-low/15 text-risk-low border-risk-low/30",
    Icon: CheckCircle2,
  },
};

export function RiskBadge({ level }: { level: RiskLevel }) {
  const { label, className, Icon } = CONFIG[level];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        className
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </span>
  );
}
