import {
  DATE_RANGES,
  DEFAULT_JOB_FILTERS,
  formatRupees,
  MAX_DISTANCE_KM,
  SHIFT_TIMES,
  VERTICALS,
  type JobFilters,
} from '@app/shared';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { BottomSheet, Button, Chip, Stepper, Text, toIconName, Toggle } from '@/components/ui';
import { useLocale } from '@/i18n';

interface FilterSheetProps {
  open: boolean;
  onClose: () => void;
  filters: JobFilters;
  onApply: (filters: JobFilters) => void;
}

export function FilterSheet({ open, onClose, filters, onApply }: FilterSheetProps) {
  const { t } = useTranslation();
  return (
    <BottomSheet open={open} onClose={onClose} title={t('filters.title')}>
      {/* Mounted per opening, so closing without applying forgets the changes. */}
      {open && <FilterForm filters={filters} onApply={onApply} />}
    </BottomSheet>
  );
}

function FilterForm({ filters, onApply }: Pick<FilterSheetProps, 'filters' | 'onApply'>) {
  const { t } = useTranslation();
  const locale = useLocale();
  const [draft, setDraft] = useState(filters);
  const change = (changes: Partial<JobFilters>) => setDraft({ ...draft, ...changes });

  return (
    <View className="gap-6">
      <Group title={t('filters.type')}>
        <Chip
          label={t('jobs.all')}
          selected={!draft.verticalId}
          onPress={() => change({ verticalId: null })}
        />
        {VERTICALS.filter(({ type }) => type === 'staffing').map(({ id, name, icon, accent }) => (
          <Chip
            key={id}
            label={name[locale]}
            icon={toIconName(icon)}
            accent={accent}
            selected={draft.verticalId === id}
            onPress={() => change({ verticalId: id })}
          />
        ))}
      </Group>

      <Group title={t('filters.when')}>
        {DATE_RANGES.map((range) => (
          <Chip
            key={range}
            label={t(`filters.dates.${range}`)}
            selected={draft.dates === range}
            onPress={() => change({ dates: range })}
          />
        ))}
      </Group>

      <Group title={t('filters.shift')}>
        {SHIFT_TIMES.map((time) => {
          const selected = draft.shiftTimes.includes(time);
          return (
            <Chip
              key={time}
              label={t(`filters.shifts.${time}`)}
              icon={time}
              selected={selected}
              onPress={() =>
                change({
                  shiftTimes: selected
                    ? draft.shiftTimes.filter((item) => item !== time)
                    : [...draft.shiftTimes, time],
                })
              }
            />
          );
        })}
      </Group>

      <View className="gap-3">
        <Stepper
          label={t('filters.minPay')}
          value={draft.minPay}
          onChange={(minPay) => change({ minPay })}
          min={0}
          max={2000}
          step={100}
          format={(value) => (value === 0 ? t('filters.anyPay') : formatRupees(value))}
        />
        <Stepper
          label={t('filters.distance')}
          value={draft.maxDistanceKm}
          onChange={(maxDistanceKm) => change({ maxDistanceKm })}
          min={1}
          max={MAX_DISTANCE_KM}
          step={1}
          format={(value) => t('common.distanceKm', { value })}
        />
      </View>

      <View className="gap-4">
        {(['food', 'sameDayPay'] as const).map((perk) => (
          <View key={perk} className="flex-row items-center justify-between gap-3">
            <Text variant="bodyStrong" style={{ flex: 1 }}>
              {t(`tags.${perk}`)}
            </Text>
            <Toggle
              value={draft[perk]}
              onChange={(value) => change({ [perk]: value })}
              accessibilityLabel={t(`tags.${perk}`)}
            />
          </View>
        ))}
      </View>

      <View className="gap-1">
        <Button hero label={t('filters.show')} onPress={() => onApply(draft)} />
        <Button
          variant="ghost"
          label={t('filters.reset')}
          onPress={() =>
            onApply({ ...DEFAULT_JOB_FILTERS, query: filters.query, sort: filters.sort })
          }
        />
      </View>
    </View>
  );
}

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <View className="gap-2">
    <Text variant="bodyStrong">{title}</Text>
    <View className="flex-row flex-wrap gap-2">{children}</View>
  </View>
);
