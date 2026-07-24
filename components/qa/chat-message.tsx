import { cn } from "@/lib/utils";
import type { QAMessage } from "@/types";
import { Bot, User } from "lucide-react";

export function ChatMessage({
  message,
  onCitationClick,
}: {
  message: QAMessage;
  onCitationClick: (page: number) => void;
}) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex gap-3", isUser && "flex-row-reverse")}>
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
          isUser ? "bg-white/10" : "bg-gradient-to-br from-violet-glow to-emerald-accent"
        )}
      >
        {isUser ? <User className="h-4 w-4 text-slate-300" /> : <Bot className="h-4 w-4 text-white" />}
      </div>
      <div className={cn("max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed", isUser ? "bg-violet-glow/15 text-slate-100" : "glass-panel text-slate-200")}>
        <p>{message.content}</p>
        {message.citations && message.citations.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {message.citations.map((c, i) => (
              <button
                key={i}
                onClick={() => onCitationClick(c.page)}
                className="rounded-md bg-emerald-accent/15 px-2 py-0.5 text-xs font-medium text-emerald-accent hover:bg-emerald-accent/25"
              >
                {c.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
