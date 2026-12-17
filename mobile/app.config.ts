import type { ExpoConfig } from 'expo/config';
import identity from './config/identity.json';

const config: ExpoConfig = {
  name: identity.appName,
  slug: identity.slug,
  scheme: identity.scheme,
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/brand/icon.png',
  userInterfaceStyle: 'automatic',
  android: {
    package: identity.androidPackage,
    // The profile wizard handles the back button itself, which predictive back would bypass.
    predictiveBackGestureEnabled: false,
    adaptiveIcon: {
      backgroundColor: '#5B4CF5',
      backgroundImage: './assets/brand/adaptive-background.png',
      foregroundImage: './assets/brand/adaptive-foreground.png',
      monochromeImage: './assets/brand/adaptive-foreground.png',
    },
  },
  web: { bundler: 'metro', favicon: './assets/brand/favicon.png' },
  plugins: [
    'expo-router',
    'expo-status-bar',
    'expo-font',
    'expo-localization',
    'expo-image',
    'expo-secure-store',
    [
      'expo-image-picker',
      {
        cameraPermission: `${identity.appName} uses the camera for your profile and ID photos.`,
        microphonePermission: false,
      },
    ],
    [
      'expo-splash-screen',
      { backgroundColor: '#5B4CF5', image: './assets/brand/splash-mark.png', imageWidth: 160 },
    ],
  ],
  experiments: { typedRoutes: true },
};

export default config;
