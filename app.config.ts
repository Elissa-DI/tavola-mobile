import type { ExpoConfig } from 'expo/config'
import { existsSync } from 'node:fs'

const GOOGLE_SERVICES = './google-services.json'
const EMERALD = '#064E3B'

/** Plain http is only allowed when the API address itself is http (local work). */
const usesHttp = (process.env.EXPO_PUBLIC_API_URL ?? 'http:').startsWith('http:')

const config: ExpoConfig = {
  name: 'Tavola',
  slug: 'tavola',
  scheme: 'tavola',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  backgroundColor: EMERALD,
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.tavola.app',
    infoPlist: usesHttp ? { NSAppTransportSecurity: { NSAllowsLocalNetworking: true } } : {},
  },
  android: {
    package: 'com.tavola.app',
    adaptiveIcon: {
      backgroundColor: EMERALD,
      foregroundImage: './assets/android-icon-foreground.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    // Firebase delivers Android push. The file stays out of git.
    ...(existsSync(GOOGLE_SERVICES) ? { googleServicesFile: GOOGLE_SERVICES } : {}),
  },
  web: { bundler: 'metro', favicon: './assets/favicon.png' },
  plugins: [
    'expo-router',
    'expo-secure-store',
    'expo-image',
    'expo-font',
    [
      'expo-splash-screen',
      { image: './assets/splash-icon.png', imageWidth: 160, backgroundColor: EMERALD },
    ],
    [
      'expo-camera',
      {
        cameraPermission: 'Tavola uses the camera to scan the QR code on your table.',
        recordAudioAndroid: false,
      },
    ],
    ['expo-build-properties', { android: { usesCleartextTraffic: usesHttp } }],
    [
      'expo-notifications',
      {
        color: EMERALD,
        icon: './assets/notification-icon.png',
        // One per channel in src/features/notifications/lib/channels.ts. A change needs a new build.
        sounds: [
          './assets/sounds/deliver.wav',
          './assets/sounds/call.wav',
          './assets/sounds/kitchen.wav',
          './assets/sounds/bar.wav',
          './assets/sounds/cancelled.wav',
          './assets/sounds/attention.wav',
          './assets/sounds/update.wav',
          './assets/sounds/order.wav',
        ],
      },
    ],
  ],
  experiments: { typedRoutes: true },
  extra: { eas: { projectId: process.env.EAS_PROJECT_ID } },
}

export default config
