import Constants from 'expo-constants'

/** Everything the build needs to know. EXPO_PUBLIC_ values are readable by anyone. */
export const env = {
  apiBaseUrl: (process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:8080/api/v1').replace(/\/$/, ''),
  webHosts: (process.env.EXPO_PUBLIC_WEB_HOSTS ?? '')
    .split(',')
    .map((host: string) => host.trim().toLowerCase())
    .filter(Boolean),
  easProjectId: Constants.expoConfig?.extra?.eas?.projectId as string | undefined,
} as const
