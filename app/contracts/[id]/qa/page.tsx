"use client";

import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Send, ArrowLeft } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { DocumentViewer } from "@/components/contracts/document-viewer";
import { ChatMessage } from "@/components/qa/chat-message";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { askQuestion, getClauses, getContract } from "@/lib/services/contracts";
import type { QAMessage } from "@/types";

export default function ContractQAPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [messages, setMessages] = useState<QAMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [sending, setSending] = useState(false);
  const [activePage, setActivePage] = useState(1);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: contract } = useQuery({
    queryKey: ["contracts", params.id],
    queryFn: () => getContract(params.id),
  });

  const { data: clauses = [] } = useQuery({
    queryKey: ["clauses", params.id],
    queryFn: () => getClauses(params.id),
  });

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim() || sending) return;

    const userMsg: QAMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: question,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setQuestion("");
    setSending(true);

    try {
      const answer = await askQuestion(params.id, userMsg.content);
      setMessages((prev) => [...prev, answer]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "Something went wrong answering that question. Please try again.",
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
      requestAnimationFrame(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
      });
    }
  }

  if (!contract) {
    return (
      <AppShell title="Loading…">
        <p className="text-sm text-slate-500">Fetching contract…</p>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={`Ask · ${contract.fileName || contract.name || "Contract"}`}
      actions={
        <Button
          variant="secondary"
          size="sm"
          onClick={() => router.push(`/contracts/${params.id}`)}
        >
          <ArrowLeft className="h-4 w-4" /> Back to contract
        </Button>
      }
    >
      <div className="grid h-[calc(100vh-160px)] grid-cols-1 gap-6 lg:grid-cols-2">
        <DocumentViewer
          contract={contract}
          clauses={clauses}
          activePage={activePage}
          onPageChange={setActivePage}
        />

        <div className="glass-panel flex h-full flex-col rounded-2xl">
          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-5">
            {messages.length === 0 && (
              <p className="pt-10 text-center text-sm text-slate-500">
                Ask anything about this contract — obligations, dates, termination rights.
              </p>
            )}
            {messages.map((m) => (
              <ChatMessage key={m.id} message={m} onCitationClick={setActivePage} />
            ))}
            {sending && (
              <div className="flex gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-glow to-emerald-accent" />
                <div className="glass-panel rounded-2xl px-4 py-3 text-sm text-slate-400">
                  Thinking…
                </div>
              </div>
            )}
          </div>
          <form onSubmit={handleSend} className="flex gap-2 border-t border-white/10 p-4">
            <Input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. What are the termination notice requirements?"
              className="flex-1"
            />
            <Button type="submit" size="icon" loading={sending} disabled={!question.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
