import { Redirect } from 'expo-router';
import { homePath } from '@/services/navigation';
import { useSession } from '@/store/session';
import { useSettings } from '@/store/settings';

/** Sends people to wherever they left off. */
export default function Index() {
  const { user, activeRole } = useSession();
  const onboardingSeen = useSettings((state) => state.onboardingSeen);

  if (user) return <Redirect href={activeRole ? homePath(activeRole) : '/role'} />;
  return <Redirect href={onboardingSeen ? '/login' : '/onboarding'} />;
}
