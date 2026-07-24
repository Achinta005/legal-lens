"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Building2, Loader2, CheckCircle2, XCircle, ScanSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { peekInvite, joinViaInvite } from "@/lib/services/organizations";
import { useAuthStore } from "@/store/auth-store";
import { toast } from "sonner";

export default function JoinOrganizationPage() {
  const params = useParams();
  const router = useRouter();
  const token = params.token as string;
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const setActiveOrgId = useAuthStore((s) => s.setActiveOrgId);

  const [status, setStatus] = useState<"loading" | "preview" | "joining" | "success" | "error">("loading");
  const [invite, setInvite] = useState<{ organizationName: string; role: string; expiresAt: string } | null>(null);
  const [joinedOrgId, setJoinedOrgId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    async function fetchInvite() {
      try {
        const data = await peekInvite(token);
        setInvite(data);
        setStatus("preview");
      } catch (err: any) {
        setErrorMsg(err?.response?.data?.message || "This invite link is invalid or has expired.");
        setStatus("error");
      }
    }
    fetchInvite();
  }, [token]);

  async function handleJoin() {
    if (!accessToken || !user) {
      // Store the token and redirect to login
      sessionStorage.setItem("pendingInviteToken", token);
      router.push("/auth/login");
      return;
    }

    setStatus("joining");
    try {
      const result = await joinViaInvite(token);
      setJoinedOrgId(result.organizationId);
      setActiveOrgId(result.organizationId);
      toast.success(`Joined ${result.organizationName}!`);
      setStatus("success");
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || "Could not join organization.");
      setStatus("error");
    }
  }

  function roleName(role: string) {
    return role?.replace("legallens_", "").charAt(0).toUpperCase() + role?.replace("legallens_", "").slice(1) || "Member";
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-deep px-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-glow to-emerald-accent shadow-glow">
            <ScanSearch className="h-6 w-6 text-white" />
          </div>
          <h1 className="font-display text-xl font-bold text-white">LegalLens</h1>
        </div>

        <div className="glass-panel-strong flex flex-col items-center gap-5 rounded-2xl p-8 text-center shadow-xl">
          {status === "loading" && (
            <>
              <Loader2 className="h-10 w-10 animate-spin text-violet-glow" />
              <p className="text-slate-300">Loading invite details…</p>
            </>
          )}

          {status === "preview" && invite && (
            <>
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-glow/10">
                <Building2 className="h-8 w-8 text-violet-glow" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Join {invite.organizationName}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  You&apos;ve been invited as a{" "}
                  <span className="font-medium text-violet-glow">
                    {roleName(invite.role)}
                  </span>
                </p>
              </div>
              {user ? (
                <Button onClick={handleJoin} className="w-full">
                  Accept & Join
                </Button>
              ) : (
                <div className="flex w-full flex-col gap-2">
                  <Button onClick={handleJoin} className="w-full">
                    Sign In to Join
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      sessionStorage.setItem("pendingInviteToken", token);
                      router.push("/auth/register");
                    }}
                    className="w-full"
                  >
                    Create Account to Join
                  </Button>
                </div>
              )}
            </>
          )}

          {status === "joining" && (
            <>
              <Loader2 className="h-10 w-10 animate-spin text-violet-glow" />
              <p className="text-slate-300">Joining organization…</p>
            </>
          )}

          {status === "success" && (
            <>
              <CheckCircle2 className="h-10 w-10 text-emerald-accent" />
              <p className="text-slate-100">You&apos;ve successfully joined the organization!</p>
              <Button
                onClick={() => router.push("/organization")}
                className="w-full"
              >
                Go to Organizations
              </Button>
            </>
          )}

          {status === "error" && (
            <>
              <XCircle className="h-10 w-10 text-risk-critical" />
              <p className="text-slate-100">{errorMsg}</p>
              <Button
                variant="outline"
                onClick={() => router.push("/organization")}
                className="w-full"
              >
                Go to Organizations
              </Button>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
