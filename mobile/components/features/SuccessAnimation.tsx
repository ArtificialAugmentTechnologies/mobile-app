import LottieView from 'lottie-react-native';
import success from '@/assets/lottie/success.json';

export function SuccessAnimation() {
  return <LottieView source={success} autoPlay loop={false} style={{ width: 180, height: 180 }} />;
}
