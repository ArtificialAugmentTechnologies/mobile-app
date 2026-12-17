import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Avatar, BottomSheet, Button, RatingStars, Text } from '@/components/ui';

interface StarSheetProps {
  open: boolean;
  onClose: () => void;
  /** Who is being rated. */
  name: string;
  saving: boolean;
  onRate: (stars: number) => void;
}

/** Used both ways: businesses rate workers, workers rate businesses. */
export function StarSheet({ open, onClose, name, saving, onRate }: StarSheetProps) {
  const { t } = useTranslation();
  const [stars, setStars] = useState(0);
  return (
    <BottomSheet open={open} onClose={onClose} title={t('rate.title')}>
      <View className="items-center gap-3">
        <Avatar name={name} size="lg" />
        <Text variant="h3" align="center">
          {name}
        </Text>
        <RatingStars value={stars} onChange={setStars} />
      </View>
      <Button
        hero
        label={t('rate.send')}
        disabled={stars === 0}
        loading={saving}
        onPress={() => onRate(stars)}
      />
    </BottomSheet>
  );
}
