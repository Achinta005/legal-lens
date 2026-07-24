"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ContractPicker } from "@/components/cross-query/contract-picker";
import { ResultsMatrix } from "@/components/cross-query/results-matrix";
import { runCrossQuery } from "@/lib/services/contracts";
import { useAuthStore } from "@/store/auth-store";
import { useRouter } from "next/navigation";
import type { CrossQueryResult } from "@/types";

export default function CrossQueryPage() {
  const router = useRouter();
  const activeOrgId = useAuthStore((s) => s.activeOrgId);

  useEffect(() => {
    if (!activeOrgId) router.replace("/organization");
  }, [activeOrgId, router]);

  if (!activeOrgId) return null;
  const [selected, setSelected] = useState<string[]>([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<CrossQueryResult[] | null>(null);

  async function handleRun() {
    if (selected.length === 0 || !question.trim()) return;
    setLoading(true);
    setProgress(0);
    setResults(null);

    const interval = setInterval(() => {
      setProgress((p) => Math.min(90, p + 100 / (selected.length * 4)));
    }, 250);

    try {
      const data = await runCrossQuery(selected, question);
      setProgress(100);
      setResults(data);
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  }

  return (
    <AppShell title="Matter Intelligence">
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
        <Card>
          <h3 className="mb-1 font-display text-sm font-semibold text-slate-200">
            Select contracts
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            Choose contracts under this matter to query across.
          </p>
          <ContractPicker selected={selected} onChange={setSelected} />
        </Card>

        <Card>
          <h3 className="mb-3 font-display text-sm font-semibold text-slate-200">
            Ask a comparative question
          </h3>
          <div className="flex gap-2">
            <Input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. Which contracts contain 30-day notice termination rights?"
              className="flex-1"
            />
            <Button
              onClick={handleRun}
              loading={loading}
              disabled={selected.length === 0 || !question.trim()}
              className="shrink-0 whitespace-nowrap px-5"
            >
              <Search className="h-4 w-4" /> Run query
            </Button>
          </div>
          <p className="mt-2 text-xs text-slate-500">{selected.length} contract(s) selected</p>

          <AnimatePresence>
            {loading && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4"
              >
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-violet-glow to-emerald-accent"
                    animate={{ width: `${progress}%` }}
                  />
                </div>
                <p className="mt-1.5 text-xs text-slate-500">Querying {selected.length} contracts…</p>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>

        {results && <ResultsMatrix results={results} />}
      </div>
    </AppShell>
  );
}
