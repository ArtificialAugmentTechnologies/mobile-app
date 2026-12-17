import type { Role } from '@app/shared';
import { router } from 'expo-router';
import { useSession } from '@/store/session';

/** Each role's own home. The rest get theirs in Phases 4 and 5. */
export const homePath = (role: Role) => (role === 'worker' ? '/worker/home' : '/home');

/**
 * Returns to the one existing Home, or opens it, leaving no finished form behind for Back.
 * Waits a frame because switching role opens the new role's screens on the next render.
 */
export function goHome() {
  requestAnimationFrame(() => {
    const { activeRole } = useSession.getState();
    router.dismissTo(activeRole ? homePath(activeRole) : '/role');
  });
}
