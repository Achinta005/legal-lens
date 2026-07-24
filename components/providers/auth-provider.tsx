"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth-store";
import { getMe, refreshToken } from "@/lib/services/auth";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const setAccessToken = useAuthStore((s) => s.setAccessToken);
  const setUser = useAuthStore((s) => s.setUser);

  useEffect(() => {
    async function hydrate() {
      try {
        const storedToken = useAuthStore.getState().accessToken;
        if (storedToken) {
          try {
            const user = await getMe();
            setUser(user);
            return;
          } catch {
            /* token might be expired, proceed to refresh */
          }
        }
        const res: any = await refreshToken();
        const token = res?.data?.session?.access_token || res?.session?.access_token || res?.accessToken;
        if (token) {
          setAccessToken(token);
          const user = await getMe();
          setUser(user);
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      } finally {
        setReady(true);
      }
    }
    hydrate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!ready) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-deep">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-glow border-t-transparent" />
      </div>
    );
  }

  return <>{children}</>;
}
