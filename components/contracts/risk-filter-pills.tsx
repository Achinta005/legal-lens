import { cn } from "@/lib/utils";
import type { RiskLevel } from "@/types";

const FILTERS: { value: RiskLevel | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "critical", label: "Critical" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

export function RiskFilterPills({
  value,
  onChange,
}: {
  value: RiskLevel | "all";
  onChange: (v: RiskLevel | "all") => void;
}) {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
      {FILTERS.map((f) => (
        <button
          key={f.value}
          onClick={() => onChange(f.value)}
          className={cn(
            "shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium transition-all outline-none",
            value === f.value
              ? "border-violet-glow/60 bg-violet-glow/20 text-white shadow-glow"
              : "border-white/10 text-slate-400 hover:border-white/20 hover:text-slate-200 hover:bg-white/5"
          )}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}
