import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import type { FieldValues } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { BottomSheet, Button, Icon, PressableScale, showToast, Text } from '@/components/ui';
import { useField, type FieldProps } from './useField';

interface PhotoFieldProps<T extends FieldValues> extends FieldProps<T> {
  hint?: string;
  /** Round for people and logos, wide for ID cards. */
  shape?: 'round' | 'card';
}

export function PhotoField<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  shape = 'round',
}: PhotoFieldProps<T>) {
  const { t } = useTranslation();
  const { field } = useField({ control, name });
  const [open, setOpen] = useState(false);
  const round = shape === 'round';
  const uri: string | undefined = field.value;

  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: round ? [1, 1] : [8, 5],
    quality: 0.7,
  };

  const pick = async (source: 'camera' | 'gallery') => {
    setOpen(false);
    try {
      if (source === 'camera') {
        const { granted } = await ImagePicker.requestCameraPermissionsAsync();
        if (!granted) return showToast(t('photo.cameraDenied'), 'error');
      }
      // Android's own photo picker shares only the chosen picture, so it needs no permission.
      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync(options)
          : await ImagePicker.launchImageLibraryAsync(options);
      const asset = result.assets?.[0];
      if (asset) field.onChange(asset.uri);
    } catch {
      showToast(t('photo.failed'), 'error');
    }
  };

  return (
    <>
      <PressableScale
        onPress={() => setOpen(true)}
        accessibilityLabel={label}
        accessibilityHint={hint}
        className="flex-row items-center gap-4"
      >
        <View
          className={`items-center justify-center overflow-hidden border border-dashed border-borderStrong bg-surfaceAlt ${
            round ? 'h-20 w-20 rounded-full' : 'h-20 w-[128px] rounded-sm'
          }`}
        >
          {uri ? (
            <Image source={uri} style={{ width: '100%', height: '100%' }} contentFit="cover" />
          ) : (
            <Icon name={round ? 'camera' : 'idCard'} size={28} color="textSecondary" />
          )}
        </View>
        <View className="flex-1 gap-0.5">
          <Text variant="bodyStrong" color="primaryText">
            {label}
          </Text>
          {hint && (
            <Text variant="caption" color="textSecondary">
              {hint}
            </Text>
          )}
        </View>
      </PressableScale>
      <BottomSheet open={open} onClose={() => setOpen(false)} title={label}>
        <Text color="textSecondary">{t('photo.cameraWhy')}</Text>
        <Button icon="camera" label={t('photo.camera')} onPress={() => void pick('camera')} />
        <Button
          variant="secondary"
          icon="image"
          label={t('photo.gallery')}
          onPress={() => void pick('gallery')}
        />
        {uri && (
          <Button
            variant="ghost"
            label={t('photo.remove')}
            onPress={() => {
              field.onChange(undefined);
              setOpen(false);
            }}
          />
        )}
      </BottomSheet>
    </>
  );
}
