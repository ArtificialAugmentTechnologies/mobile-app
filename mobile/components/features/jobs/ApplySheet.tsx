import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { BottomSheet, Button, Input, Text } from '@/components/ui';
import { useApply } from '@/hooks/useJobs';
import { SuccessAnimation } from '../SuccessAnimation';

interface ApplySheetProps {
  jobId: string;
  open: boolean;
  onClose: () => void;
}

export function ApplySheet({ jobId, open, onClose }: ApplySheetProps) {
  const { t } = useTranslation();
  const [note, setNote] = useState('');
  const apply = useApply(jobId);

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={t(apply.isSuccess ? 'apply.sent' : 'apply.title')}
    >
      {apply.isSuccess ? (
        <View className="items-center gap-3">
          <SuccessAnimation />
          <Text color="textSecondary" align="center">
            {t('apply.sentBody')}
          </Text>
          <View className="gap-1 self-stretch">
            <Button
              label={t('apply.track')}
              onPress={() => {
                onClose();
                router.dismissTo('/worker/jobs');
              }}
            />
            <Button variant="ghost" label={t('common.close')} onPress={onClose} />
          </View>
        </View>
      ) : (
        <View className="gap-4">
          <Text color="textSecondary">{t('apply.body')}</Text>
          <Input
            label={t('apply.note')}
            placeholder={t('apply.notePlaceholder')}
            value={note}
            onChangeText={setNote}
            maxLength={200}
            multiline
          />
          <Button
            hero
            label={t('apply.send')}
            onPress={() => apply.mutate(note)}
            loading={apply.isPending}
          />
        </View>
      )}
    </BottomSheet>
  );
}
