import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider, useStore } from '../src/store';
import { useReminders } from '../src/reminders';
import { C } from '../src/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  // The system font needs no loading; only the small riyal-sign font does.
  const [loaded, error] = useFonts({ SaudiRiyal: require('../assets/fonts/SaudiRiyal.ttf'), 'SaudiRiyal-Bold': require('../assets/fonts/SaudiRiyal-Bold.ttf') });
  const ready = loaded || !!error;

  useEffect(() => { if (ready) SplashScreen.hideAsync().catch(() => {}); }, [ready]);
  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Nav />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

// Re-renders with the store, so a language or theme change reaches the navigator too.
function Nav() {
  const { themeName, state } = useStore();
  useReminders(state); // phone reminders before each payment is due
  return (
    <>
      <StatusBar style={themeName === 'dark' ? 'light' : 'dark'} />
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.ground }, gestureEnabled: state.lang === 'en' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
      <Stack.Screen name="lock" options={{ gestureEnabled: false, animation: 'fade' }} />
      <Stack.Screen name="(tabs)" options={{ gestureEnabled: false, animation: 'fade' }} />
      <Stack.Screen name="scan" options={{ presentation: 'fullScreenModal' }} />
      <Stack.Screen name="offer" />
      <Stack.Screen name="order/[id]" />
      <Stack.Screen name="pay" />
      <Stack.Screen name="hardship" />
      <Stack.Screen name="card" />
      <Stack.Screen name="card-subscribe" options={{ gestureEnabled: false }} />
      <Stack.Screen name="store/[id]" />
      <Stack.Screen name="group/[id]" />
      <Stack.Screen name="jamiya/index" />
      <Stack.Screen name="jamiya/new" />
      <Stack.Screen name="jamiya/[id]" />
    </Stack>
    </>
  );
}
