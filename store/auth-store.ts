import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/types";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  activeOrgId: string | null;
  setAccessToken: (token: string) => void;
  setUser: (user: User | null) => void;
  setActiveOrgId: (id: string | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      activeOrgId: null,
      setAccessToken: (token) => set({ accessToken: token }),
      setUser: (user) => set({ user }),
      setActiveOrgId: (id) => set({ activeOrgId: id }),
      logout: () => set({ user: null, accessToken: null, activeOrgId: null }),
    }),
    {
      name: "legallens-auth",
      partialize: (state) => ({
        accessToken: state.accessToken,
        user: state.user,
        activeOrgId: state.activeOrgId,
      }),
    }
  )
);
