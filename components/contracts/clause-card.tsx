"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { RiskBadge } from "@/components/ui/risk-badge";
import type { Clause, RiskLevel } from "@/types";
import { cn, getCanonicalRisk } from "@/lib/utils";

export function ClauseCard({
  clause,
  active,
  onClick,
}: {
  clause: Clause;
  active?: boolean;
  onClick?: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const lvl = getCanonicalRisk(clause);
  const showExplanation = (lvl === "critical" || lvl === "high") && Boolean(clause.explanation);

  return (
    <div
      onClick={onClick}
      className={cn(
        "glass-panel cursor-pointer rounded-xl p-4 transition-all",
        active
          ? "border border-violet-glow/50 bg-violet-glow/5 shadow-glow"
          : "border border-transparent hover:bg-white/5"
      )}
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500">Page {clause.pageNumber}</span>
        <RiskBadge level={lvl} />
      </div>
      <p className="text-sm leading-relaxed text-slate-200">{clause.text}</p>

      {showExplanation && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setExpanded((v) => !v);
            }}
            className="mt-3 flex items-center gap-1.5 text-xs font-medium text-violet-glow"
          >
            Why this is risky
            <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", expanded && "rotate-180")} />
          </button>

          {expanded && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mt-2 rounded-lg bg-black/20 p-3 text-xs leading-relaxed text-slate-400"
            >
              {clause.explanation}
            </motion.p>
          )}
        </>
      )}
    </div>
  );
}