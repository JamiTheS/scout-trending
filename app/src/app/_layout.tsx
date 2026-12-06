import '@/data/notify'; // déclare la tâche d'arrière-plan au démarrage

import * as Notifications from 'expo-notifications';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { StoreProvider, useStore } from '@/data/store';
import { t } from '@/i18n';
import { usePalette } from '@/theme';

SplashScreen.preventAutoHideAsync();

function openFromNotification(resp: Notifications.NotificationResponse | null) {
  const url = resp?.notification.request.content.data?.url;
  if (typeof url === 'string' && url.startsWith('/repo/')) router.push(url as never);
}

function Root() {
  const { ready } = useStore();
  const p = usePalette();

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  useEffect(() => {
    if (!ready || Platform.OS === 'web') return;
    Notifications.getLastNotificationResponseAsync().then(openFromNotification);
    const sub = Notifications.addNotificationResponseReceivedListener(openFromNotification);
    return () => sub.remove();
  }, [ready]);

  if (!ready) return null;
  return (
    <Stack screenOptions={{ contentStyle: { backgroundColor: p.ground }, headerTintColor: p.up }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false, title: t.trending }} />
      <Stack.Screen
        name="repo/[owner]/[name]"
        options={{ headerTransparent: true, headerTitle: '', headerBackButtonDisplayMode: 'minimal' }}
      />
      <Stack.Screen name="settings" options={{ presentation: 'modal', title: t.settings }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false, animation: 'fade' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const scheme = useColorScheme();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
        <StoreProvider>
          <StatusBar style="auto" />
          <Root />
        </StoreProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
