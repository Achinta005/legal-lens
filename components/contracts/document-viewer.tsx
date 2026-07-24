"use client";

import { ChevronLeft, ChevronRight, FileWarning } from "lucide-react";
import type { Clause, Contract } from "@/types";
import { riskColor } from "@/lib/utils";

export function DocumentViewer({
  contract,
  clauses,
  activePage,
  onPageChange,
  activeClauseId,
}: {
  contract: Contract;
  clauses: Clause[];
  activePage: number;
  onPageChange: (page: number) => void;
  activeClauseId?: string | null;
}) {
  const totalPages = contract.pageCount || 1;
  const pageClauses = clauses.filter((c) => c.pageNumber === activePage);

  const fileUrl =
    (contract as any).fileUrl ||
    (contract as any).s3Key ||
    (contract as any).s3_key ||
    (contract as any).url ||
    null;

  return (
    <div className="glass-panel flex h-full flex-col overflow-hidden rounded-2xl">
      <div className="relative flex-1 w-full h-full bg-slate-midnight/60 p-0 overflow-hidden">
        {fileUrl ? (
          <iframe
            src={`https://docs.google.com/gview?url=${encodeURIComponent(fileUrl)}&embedded=true`}
            className="block h-full w-full min-w-full max-w-full border-0"
            style={{ width: "100%", height: "100%" }}
            title={contract.name}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-sm text-slate-500">
            <FileWarning className="h-5 w-5 text-slate-600" />
            <p>No document preview available.</p>
            <p className="text-xs text-slate-600">
              The contract file URL is missing from the API response.
            </p>
          </div>
        )}
        {pageClauses.map((clause) =>
          clause.boundingBox ? (
            <div
              key={clause.id}
              className={`absolute rounded-sm border-2 transition-all duration-200 ${
                clause.id === activeClauseId ? "z-10 ring-2 ring-white/40" : ""
              }`}
              style={{
                left: `${clause.boundingBox.x}%`,
                top: `${clause.boundingBox.y}%`,
                width: `${clause.boundingBox.width}%`,
                height: `${clause.boundingBox.height}%`,
                borderColor: riskColor(clause.riskLevel),
                backgroundColor: `${riskColor(clause.riskLevel)}${
                  clause.id === activeClauseId ? "33" : "1A"
                }`,
              }}
            />
          ) : null
        )}
      </div>
    </div>
  );
}