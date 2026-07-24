"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import apiClient from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth-store";

function VerifiedContent() {
  const params = useSearchParams();
  const router = useRouter();
  const setAccessToken = useAuthStore((s) => s.setAccessToken);
  const setUser = useAuthStore((s) => s.setUser);

  const accessToken = params.get("access_token") || params.get("token");
  const type = params.get("type") || "email";

  const [status, setStatus] = useState<"pending" | "success" | "error">("pending");

  useEffect(() => {
    if (!accessToken) {
      setStatus("error");
      return;
    }

    apiClient
      .post("/legallens/auth/verify-callback", {
        access_token: accessToken,
        type,
      })
      .then((res) => {
        const sessionToken =
          res.data?.data?.session?.access_token ||
          res.data?.session?.access_token ||
          accessToken;
        const userData = res.data?.data?.user || res.data?.user;
        if (sessionToken) setAccessToken(sessionToken);
        if (userData) setUser(userData);
        setStatus("success");
      })
      .catch(() => {
        setStatus("error");
      });
  }, [accessToken, type, setAccessToken, setUser]);

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="glass-panel-strong flex w-full max-w-sm flex-col items-center gap-4 rounded-2xl p-10 text-center shadow-xl">
        {status === "pending" && (
          <>
            <Loader2 className="h-10 w-10 animate-spin text-violet-glow" />
            <p className="text-slate-300">Verifying your email token…</p>
          </>
        )}
        {status === "success" && (
          <>
            <CheckCircle2 className="h-10 w-10 text-emerald-accent" />
            <p className="text-slate-100">Email verified successfully! You are now logged in.</p>
            <Button onClick={() => router.push("/organization")} className="w-full">
              Go to Organizations
            </Button>
          </>
        )}
        {status === "error" && (
          <>
            <XCircle className="h-10 w-10 text-risk-critical" />
            <p className="text-slate-100">This verification link is invalid or has expired.</p>
            <Button
              variant="outline"
              onClick={() => router.push("/auth/login")}
              className="w-full"
            >
              Back to Sign In
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export default function VerifiedPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-deep">
          <Loader2 className="h-10 w-10 animate-spin text-violet-glow" />
        </div>
      }
    >
      <VerifiedContent />
    </Suspense>
  );
}
