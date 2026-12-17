import { isRole } from '@app/shared';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { BusinessForm } from '@/components/features/profile/BusinessForm';
import { CustomerForm } from '@/components/features/profile/CustomerForm';
import { PartnerForm } from '@/components/features/profile/PartnerForm';
import { WorkerForm } from '@/components/features/profile/WorkerForm';
import { useSession } from '@/store/session';

/** Creates a profile, or edits the one that already exists. */
export default function ProfileSetup() {
  const { role } = useLocalSearchParams<{ role: string }>();
  const [profiles] = useState(() => useSession.getState().user?.profiles);

  if (!isRole(role)) return <Redirect href="/role" />;
  switch (role) {
    case 'worker':
      return <WorkerForm saved={profiles?.worker} />;
    case 'business':
      return <BusinessForm saved={profiles?.business} />;
    case 'customer':
      return <CustomerForm saved={profiles?.customer} />;
    case 'partner':
      return <PartnerForm saved={profiles?.partner} />;
  }
}
