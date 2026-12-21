import { useEffect } from 'react';
import { AppState, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../../src/store';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../../src/theme';
import { T } from '../../src/ui';
import { isEn } from '../../src/i18n';

const icon = (name) => ({ color, focused }) => <Ionicons name={focused ? name : `${name}-outline`} size={24} color={color} />;

export default function TabsLayout() {
  const router = useRouter();
  const { state, unlocked, lock } = useStore();
  const insets = useSafeAreaInsets();

  // Lock the app whenever it goes to the background.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { if (s === 'background') lock(); });
    return () => sub.remove();
  }, [lock]);

  if (!state.user) return <Redirect href="/onboarding" />;
  if (!unlocked) return <Redirect href="/lock" />;

  // Arabic reads right to left, so the order flips with the language: Home always sits first.
  const tabs = [
    <Tabs.Screen key="home" name="home" options={{ title: 'الرئيسية', tabBarIcon: icon('home') }} />,
    <Tabs.Screen key="shop" name="shop" options={{ title: 'تسوّق', tabBarIcon: icon('storefront') }} />,
    <Tabs.Screen
      key="scanbtn"
      name="scanbtn"
      options={{
        title: 'امسح',
        tabBarIcon: () => (
          <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center', marginTop: -22, borderWidth: 4, borderColor: C.tabBar }}>
            <Ionicons name="qr-code" size={22} color={C.white} />
          </View>
        ),
      }}
      listeners={{ tabPress: (e) => { e.preventDefault(); router.push('/scan'); } }}
    />,
    <Tabs.Screen key="orders" name="orders" options={{ title: 'أقساطي', tabBarIcon: icon('calendar') }} />,
    <Tabs.Screen key="account" name="account" options={{ title: 'حسابي', tabBarIcon: icon('person-circle') }} />,
  ];

  // A floating bar with rounded ends, lifted off the bottom edge.
  return (
    <Tabs
      safeAreaInsets={{ bottom: 0 }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.blue,
        tabBarInactiveTintColor: C.mut,
        tabBarLabel: ({ color, children }) => <T w="m" size={11} color={color} center>{children}</T>,
        tabBarStyle: {
          position: 'absolute', left: 18, right: 18, bottom: Math.max(insets.bottom, 12) + 4,
          height: 68, paddingTop: 8, paddingBottom: 8, borderRadius: 34, borderTopWidth: 0, backgroundColor: C.tabBar,
          shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 12,
        },
        tabBarItemStyle: { borderRadius: 30 },
        sceneStyle: { backgroundColor: C.ground },
      }}
    >
      {isEn() ? tabs : [...tabs].reverse()}
    </Tabs>
  );
}
