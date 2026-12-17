import { OTP_LENGTH, OTP_RESEND_SECONDS } from '@app/shared';
import { useMutation } from '@tanstack/react-query';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Badge, Button, OtpInput, Screen, showToast, Text } from '@/components/ui';
import { USE_MOCK_API } from '@/config/app';
import { authApi } from '@/services/api';
import { errorCode } from '@/services/errors';
import { useSession } from '@/store/session';

/** Counts down from a finish time, so it stays right after the app has been in the background. */
function useCountdown(seconds: number) {
  const [endsAt, setEndsAt] = useState(() => Date.now() + seconds * 1000);
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [endsAt]);

  return { left, restart: () => setEndsAt(Date.now() + seconds * 1000) };
}

export default function Otp() {
  const { t } = useTranslation();
  const { phone } = useLocalSearchParams<{ phone?: string }>();
  const signIn = useSession((state) => state.signIn);
  const [code, setCode] = useState('');
  const { left, restart } = useCountdown(OTP_RESEND_SECONDS);

  const verify = useMutation({
    mutationFn: async (entered: string) => signIn(await authApi.verifyOtp(phone ?? '', entered)),
    // Signing in closes the login screens; the index route then picks the right place to land.
    onSuccess: () => router.replace('/'),
    onError: () => setCode(''),
  });
  const resend = useMutation({
    mutationFn: () => authApi.requestOtp(phone ?? ''),
    onSuccess: () => {
      restart();
      setCode('');
      verify.reset();
      showToast(t('otp.resent'), 'success');
    },
    onError: (error) => showToast(t(`apiErrors.${errorCode(error)}`), 'error'),
  });

  if (!phone) return <Redirect href="/login" />;
  return (
    <Screen
      title={t('otp.title')}
      subtitle={t('otp.subtitle', { phone: `+91 ${phone.slice(0, 5)} ${phone.slice(5)}` })}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/login'))}
      footer={
        <Button
          hero
          label={t('otp.verify')}
          onPress={() => verify.mutate(code)}
          disabled={code.length < OTP_LENGTH && !verify.isPending}
          loading={verify.isPending}
        />
      }
    >
      <View className="gap-4">
        <OtpInput
          value={code}
          onChange={(value) => {
            setCode(value);
            if (value) verify.reset();
          }}
          onComplete={(value) => verify.mutate(value)}
          error={verify.isError ? t(`apiErrors.${errorCode(verify.error)}`) : undefined}
          autoFocus
        />
        {USE_MOCK_API && <Badge tone="info" icon="info" label={t('otp.testCode')} />}
        {left > 0 ? (
          <Text color="textSecondary" tabular>
            {t('otp.resendIn', { seconds: left })}
          </Text>
        ) : (
          <Button
            variant="secondary"
            compact
            label={t('otp.resend')}
            onPress={() => resend.mutate()}
            loading={resend.isPending}
          />
        )}
      </View>
    </Screen>
  );
}
