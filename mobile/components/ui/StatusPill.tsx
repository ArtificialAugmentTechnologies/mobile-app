import type { AnyStatus } from '@app/shared';
import { useTranslation } from 'react-i18next';
import { Badge, type Tone } from './Badge';

const tones: Record<AnyStatus, Tone> = {
  applied: 'info',
  shortlisted: 'primary',
  invited: 'accent',
  confirmed: 'success',
  completed: 'success',
  rejected: 'error',
  requested: 'warning',
  accepted: 'info',
  onTheWay: 'secondary',
  arrived: 'secondary',
  fixing: 'primary',
  cancelled: 'error',
  pending: 'warning',
  paid: 'success',
};

export function StatusPill({ status }: { status: AnyStatus }) {
  const { t } = useTranslation();
  return <Badge label={t(`status.${status}`)} tone={tones[status]} dot />;
}
