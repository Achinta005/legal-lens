"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import apiClient from "@/lib/api-client";
import { Button } from "@/components/ui/button";

export default function VerifyPage() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token");
  const [status, setStatus] = useState<"pending" | "success" | "error">("pending");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      return;
    }
    apiClient
      .post("/legallens/auth/verify", { token })
      .then(() => setStatus("success"))
      .catch(() => setStatus("error"));
  }, [token]);

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="glass-panel-strong flex w-full max-w-sm flex-col items-center gap-4 rounded-2xl p-10 text-center">
        {status === "pending" && (
          <>
            <Loader2 className="h-10 w-10 animate-spin text-violet-glow" />
            <p className="text-slate-300">Verifying your email…</p>
          </>
        )}
        {status === "success" && (
          <>
            <CheckCircle2 className="h-10 w-10 text-emerald-accent" />
            <p className="text-slate-100">Email verified. You can sign in now.</p>
            <Button onClick={() => router.push("/auth/login")} className="w-full">
              Go to sign in
            </Button>
          </>
        )}
        {status === "error" && (
          <>
            <XCircle className="h-10 w-10 text-risk-critical" />
            <p className="text-slate-100">This verification link is invalid or expired.</p>
            <Button
              variant="outline"
              onClick={() => router.push("/auth/login")}
              className="w-full"
            >
              Back to sign in
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
