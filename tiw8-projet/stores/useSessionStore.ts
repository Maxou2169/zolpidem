import { create } from "zustand";

interface Session {
  name: string;
}

interface SessionStore {
  sessionStore: Session | null;
  setSessionStore: (name: string) => void;
  clearSessionStore: () => void;
}

export const useSessionStore = create<SessionStore>((set) => ({
    sessionStore: null,

  setSessionStore: (name: string) => set({ sessionStore: { name } }),

  clearSessionStore: () => set({ sessionStore: null }),
}));