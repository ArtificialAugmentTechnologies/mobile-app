import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Role, Session, User } from '@app/shared';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { clearTokens, saveTokens } from '@/services/tokens';

interface SessionState {
  user: User | null;
  /** Which of the user's roles the app is showing. Always one they have a profile for. */
  activeRole: Role | null;
  signIn: (session: Session) => Promise<void>;
  signOut: () => Promise<void>;
  setUser: (user: User, activeRole: Role) => void;
  switchRole: (role: Role) => void;
}

const firstRole = (user: User) => (Object.keys(user.profiles) as Role[])[0] ?? null;

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      user: null,
      activeRole: null,
      signIn: async (session) => {
        await saveTokens(session);
        set({ user: session.user, activeRole: firstRole(session.user) });
      },
      signOut: async () => {
        await clearTokens();
        set({ user: null, activeRole: null });
      },
      setUser: (user, activeRole) => set({ user, activeRole }),
      switchRole: (role) =>
        set((state) => (state.user?.profiles[role] ? { activeRole: role } : state)),
    }),
    { name: 'session', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
