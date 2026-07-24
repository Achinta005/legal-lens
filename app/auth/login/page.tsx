"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ScanSearch, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { login, oauthUrl } from "@/lib/services/auth";
import { useAuthStore } from "@/store/auth-store";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const setAccessToken = useAuthStore((s) => s.setAccessToken);
  const setUser = useAuthStore((s) => s.setUser);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res: any = await login({ email, password });
      const token = res?.data?.session?.access_token || res?.accessToken || res?.session?.access_token;
      const userObj = res?.data?.user || res?.user;
      if (token) setAccessToken(token);
      if (userObj) setUser(userObj);
      toast.success("Welcome back");
      const pendingToken = sessionStorage.getItem("pendingInviteToken");
      if (pendingToken) {
        sessionStorage.removeItem("pendingInviteToken");
        window.location.href = `/organization/join/${pendingToken}`;
      } else {
        window.location.href = "/organization";
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-glow to-emerald-accent shadow-glow">
            <ScanSearch className="h-6 w-6 text-white" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-white">
            Sign in to LegalLens
          </h1>
          <p className="text-sm text-slate-400">
            Contract intelligence for legal teams
          </p>
        </div>

        <div className="glass-panel-strong rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">Email</label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@lawfirm.com"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">Password</label>
              <Input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            {error && <p className="text-xs text-risk-critical">{error}</p>}
            <Button type="submit" loading={loading} className="mt-2 w-full">
              Sign in
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-xs text-slate-500">or continue with</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" onClick={() => (window.location.href = oauthUrl("google"))}>
              <svg viewBox="0 0 24 24" className="h-4 w-4">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.14-2.99 4.48-6.51 4.48-3.87 0-7.19-3.13-7.19-7s3.32-7 7.19-7c1.87 0 3.5.68 4.75 1.78l2.15-2.15C17.13 2.3 14.9 1.5 12.19 1.5 6.9 1.5 2.5 5.8 2.5 11s4.4 9.5 9.69 9.5c5.6 0 9.31-3.94 9.31-9.5 0-.64-.07-1.24-.15-1.9Z"
                />
              </svg>
              Google
            </Button>
            <Button variant="outline" onClick={() => (window.location.href = oauthUrl("github"))}>
              <Github className="h-4 w-4" />
              GitHub
            </Button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-400">
          Don&apos;t have an account?{" "}
          <Link href="/auth/register" className="text-violet-glow hover:underline">
            Create one
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
