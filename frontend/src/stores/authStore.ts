import { create } from "zustand";
import type { UserProfile } from "../types/auth";

type AuthenticationStatus = "initializing" | "authenticated" | "unauthenticated";

interface AuthState {
  status: AuthenticationStatus;
  user: UserProfile | null;
  setInitializing: () => void;
  setAuthenticated: (user: UserProfile) => void;
  clearAuthentication: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  status: "initializing",
  user: null,
  setInitializing: () => set({ status: "initializing", user: null }),
  setAuthenticated: (user) => set({ status: "authenticated", user }),
  clearAuthentication: () => set({ status: "unauthenticated", user: null }),
}));
