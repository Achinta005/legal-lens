import { CheckCircle2, XCircle } from "lucide-react";
import type { CrossQueryResult } from "@/types";

export function ResultsMatrix({ results }: { results: CrossQueryResult[] }) {
  return (
    <div className="glass-panel overflow-hidden rounded-2xl">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-slate-500">
            <th className="px-5 py-3.5 font-medium">Contract</th>
            <th className="px-5 py-3.5 font-medium">Match</th>
            <th className="px-5 py-3.5 font-medium">Answer</th>
            <th className="px-5 py-3.5 font-medium">Citations</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r) => (
            <tr key={r.contractId} className="border-b border-white/5 last:border-0">
              <td className="px-5 py-4 font-medium text-slate-100">{r.contractName}</td>
              <td className="px-5 py-4">
                {r.matched ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-accent" />
                ) : (
                  <XCircle className="h-4 w-4 text-slate-600" />
                )}
              </td>
              <td className="max-w-md px-5 py-4 text-slate-300">{r.answer}</td>
              <td className="px-5 py-4">
                <div className="flex flex-wrap gap-1.5">
                  {r.citations.map((c, i) => (
                    <span
                      key={i}
                      className="rounded-md bg-emerald-accent/15 px-2 py-0.5 text-xs font-medium text-emerald-accent"
                    >
                      {c.label}
                    </span>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
